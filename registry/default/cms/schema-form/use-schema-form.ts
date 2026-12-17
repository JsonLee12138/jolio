"use client";

import * as React from "react";
import { useForm } from "@tanstack/react-form";
import type { z } from "zod";
import type {
  InferSchemaValues,
  SchemaFormErrorSnapshot,
  SchemaFormFieldConfig,
  SchemaFormFieldValue,
  SchemaFormInstance,
  SchemaFormTriggerEvent,
  SchemaFormValidatorTrigger,
  SchemaFormValues,
  UseSchemaFormOptions,
} from "./types";
import {
  buildSubmissionPayload,
  evaluateFieldState,
  getDependencyFieldNames,
  inferRequiredFields,
  isZodSchema,
  mergeFieldDefaultValues,
  resolveSchemaFields,
  shallowChangedKeys,
  validateWithZod,
} from "./utils";

interface FullValidationResult<TValues> {
  valid: boolean;
  parsedData: TValues;
}

async function runSingleFieldValidator(
  field: SchemaFormFieldConfig<SchemaFormValues>,
  value: SchemaFormFieldValue,
  allValues: SchemaFormValues,
): Promise<string | undefined> {
  if (!field.validator) {
    return undefined;
  }

  if (isZodSchema(field.validator)) {
    const parsed = field.validator.safeParse(value);

    if (parsed.success) {
      return undefined;
    }

    return parsed.error.issues[0]?.message ?? "Invalid value";
  }

  return await Promise.resolve(field.validator(value, allValues));
}

function hasTriggerEvent(
  trigger: SchemaFormValidatorTrigger,
  event: SchemaFormTriggerEvent,
): boolean {
  return Array.isArray(trigger) ? trigger.includes(event) : trigger === event;
}

export function useSchemaForm<
  TSchema extends z.ZodType = z.ZodType,
  TValues extends SchemaFormValues = InferSchemaValues<TSchema>,
>(options: UseSchemaFormOptions<TSchema, TValues>): SchemaFormInstance<TValues> {
  const {
    schema,
    fieldsUI,
    sections,
    defaultValues,
    validatorTrigger = "onSubmit",
    reValidateTrigger = "onChange",
    validateDebounce = 0,
    preserveHiddenValues = false,
    onSubmit,
    onValuesChange,
  } = options;

  const normalizedFields = React.useMemo(
    () => resolveSchemaFields<TValues>(schema, fieldsUI),
    [fieldsUI, schema],
  );

  const initialMergedValues = React.useMemo(
    () => mergeFieldDefaultValues(normalizedFields, defaultValues),
    [defaultValues, normalizedFields],
  );

  const form = useForm({
    defaultValues: initialMergedValues,
  });

  const writeFormField = React.useCallback(
    (fieldName: string, nextValue: SchemaFormFieldValue) => {
      // SAFETY: Dynamic top-level keys write entries onto TanStack Form's `SchemaFormValues` store.
      const setField = form.setFieldValue as (field: string, updater: SchemaFormFieldValue) => void;

      setField(fieldName, nextValue);
    },
    [form],
  );

  const requiredFields = React.useMemo(() => inferRequiredFields(schema), [schema]);

  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const errorSnapshotRef = React.useRef<SchemaFormErrorSnapshot>({
    errors: {},
    formError: undefined,
    submitFailureCount: 0,
  });

  const errorListenersRef = React.useRef<Set<() => void>>(new Set());
  const validationSeqRef = React.useRef<Record<string, number>>({});
  const debounceTimersRef = React.useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const fieldsRef = React.useRef(normalizedFields);
  const schemaRef = React.useRef(schema);
  const requiredFieldsRef = React.useRef(requiredFields);
  const preserveHiddenRef = React.useRef(preserveHiddenValues);
  const onSubmitRef = React.useRef(onSubmit);
  const onValuesChangeRef = React.useRef(onValuesChange);

  React.useLayoutEffect(() => {
    fieldsRef.current = normalizedFields;
    schemaRef.current = schema;
    requiredFieldsRef.current = requiredFields;
    preserveHiddenRef.current = preserveHiddenValues;
    onSubmitRef.current = onSubmit;
    onValuesChangeRef.current = onValuesChange;
  }, [normalizedFields, onSubmit, onValuesChange, preserveHiddenValues, requiredFields, schema]);

  const manuallyEditedRef = React.useRef<Set<string>>(new Set());
  const prevValuesRef = React.useRef<SchemaFormValues>({ ...initialMergedValues });

  const clearDebounceTimer = React.useCallback((name?: string) => {
    if (name !== undefined) {
      const existing = debounceTimersRef.current.get(name);

      if (existing !== undefined) {
        clearTimeout(existing);
        debounceTimersRef.current.delete(name);
      }

      return;
    }

    for (const timer of debounceTimersRef.current.values()) {
      clearTimeout(timer);
    }

    debounceTimersRef.current.clear();
  }, []);

  React.useEffect(() => () => clearDebounceTimer(), [clearDebounceTimer]);

  const emitErrorSnapshot = React.useCallback((next: SchemaFormErrorSnapshot) => {
    errorSnapshotRef.current = next;

    for (const listener of errorListenersRef.current) {
      listener();
    }
  }, []);

  const setFieldError = React.useCallback(
    (name: Extract<keyof TValues, string> | (string & {}), message?: string) => {
      const prev = errorSnapshotRef.current;
      const nextErrors = { ...prev.errors };

      if (message) {
        nextErrors[name] = message;
      } else {
        delete nextErrors[name];
      }

      emitErrorSnapshot({
        ...prev,
        errors: nextErrors,
      });
    },
    [emitErrorSnapshot],
  );

  const setErrors = React.useCallback(
    (nextErrors: Record<string, string>, nextFormError?: string) => {
      const prev = errorSnapshotRef.current;
      emitErrorSnapshot({
        ...prev,
        errors: { ...nextErrors },
        formError: nextFormError,
      });
    },
    [emitErrorSnapshot],
  );

  const setFormError = React.useCallback(
    (message?: string) => {
      const prev = errorSnapshotRef.current;
      emitErrorSnapshot({
        ...prev,
        formError: message,
      });
    },
    [emitErrorSnapshot],
  );

  const clearErrors = React.useCallback(() => {
    const prev = errorSnapshotRef.current;

    if (Object.keys(prev.errors).length === 0 && !prev.formError) {
      return;
    }

    emitErrorSnapshot({
      ...prev,
      errors: {},
      formError: undefined,
    });
  }, [emitErrorSnapshot]);

  const subscribeValues = React.useCallback(
    (listener: () => void) => {
      const subscription = form.store.subscribe(() => {
        listener();
      });

      return () => {
        subscription.unsubscribe();
      };
    },
    [form.store],
  );

  const getValuesSnapshot = React.useCallback((): TValues => {
    // SAFETY: TanStack Form store is initialized from `TValues`-shaped `defaultValues`.
    return form.store.state.values as TValues;
  }, [form.store]);

  const subscribeErrors = React.useCallback((listener: () => void) => {
    errorListenersRef.current.add(listener);

    return () => {
      errorListenersRef.current.delete(listener);
    };
  }, []);

  const getErrorsSnapshot = React.useCallback((): SchemaFormErrorSnapshot => {
    return errorSnapshotRef.current;
  }, []);

  React.useEffect(() => {
    const subscription = form.store.subscribe(() => {
      const current = form.store.state.values;
      const cb = onValuesChangeRef.current;

      if (!cb) {
        prevValuesRef.current = { ...current };

        return;
      }

      const changed = shallowChangedKeys(prevValuesRef.current, current);

      if (changed.length > 0) {
        // SAFETY: `prevValuesRef` tracks prior `form.store.state.values` snapshots for `TValues`.
        const prev = prevValuesRef.current as TValues;
        prevValuesRef.current = { ...current };
        // SAFETY: `current` holds the live form values matching `TValues`.
        cb(changed, current as TValues, prev);
      }
    });

    return () => subscription.unsubscribe();
  }, [form.store]);

  const applyDerivedAndCascade = React.useCallback(
    (changedOriginKey: string, snapshot: SchemaFormValues): string[] => {
      const resetFields: string[] = [];
      const working: SchemaFormValues = { ...snapshot };

      for (const field of fieldsRef.current) {
        if (field.name === changedOriginKey) {
          continue;
        }

        const deps = getDependencyFieldNames(field);

        if (field.resetOnDependencyChange && deps.includes(changedOriginKey)) {
          const resetTarget =
            "defaultValue" in field && field.defaultValue !== undefined
              ? field.defaultValue
              : undefined;

          if (!Object.is(working[field.name], resetTarget)) {
            working[field.name] = resetTarget;
            writeFormField(field.name, resetTarget);
            resetFields.push(field.name);
          }

          manuallyEditedRef.current.delete(field.name);
          continue;
        }

        if (field.derive && !manuallyEditedRef.current.has(field.name)) {
          // SAFETY: `working` mirrors `SchemaFormValues` compatible with `Partial<TValues>`.
          const derived = field.derive(working as Partial<TValues>);

          if (!Object.is(working[field.name], derived)) {
            working[field.name] = derived;
            writeFormField(field.name, derived);
          }
        }
      }

      return resetFields;
    },
    [writeFormField],
  );

  const validateSingleField = React.useCallback(
    async (name: string): Promise<string | undefined> => {
      const currentValues = form.store.state.values;
      const fieldCfg = fieldsRef.current.find((f) => f.name === name);

      if (!fieldCfg) {
        return undefined;
      }

      const evalState = evaluateFieldState(
        fieldCfg,
        // SAFETY: `currentValues` holds the live `TValues` state from `form.store`.
        currentValues as TValues,
        requiredFieldsRef.current,
      );

      if (evalState.hidden) {
        setFieldError(name, undefined);

        return undefined;
      }

      const seq = (validationSeqRef.current[name] ?? 0) + 1;
      validationSeqRef.current[name] = seq;

      const { payload } = buildSubmissionPayload(
        fieldsRef.current,
        // SAFETY: `currentValues` holds the live `TValues` state from `form.store`.
        currentValues as TValues,
        requiredFieldsRef.current,
        preserveHiddenRef.current,
      );

      let nextErr: string | undefined;

      if (fieldCfg.validator) {
        nextErr = await runSingleFieldValidator(
          // SAFETY: Widened field config preserves `validator` signature for runtime dispatch.
          fieldCfg as SchemaFormFieldConfig<SchemaFormValues>,
          payload[name],
          payload,
        );
      }

      if (!nextErr && schemaRef.current) {
        const zodRes = validateWithZod(schemaRef.current, payload);
        nextErr = zodRes.fieldErrors[name];
      }

      if (validationSeqRef.current[name] !== seq) {
        return undefined;
      }

      setFieldError(name, nextErr);

      return nextErr;
    },
    [form.store, setFieldError],
  );

  const runFullValidation = React.useCallback(
    async (applyNormalizationToForm: boolean): Promise<FullValidationResult<TValues>> => {
      const raw = form.store.state.values;

      const { payload, hiddenFieldNames, visibleFieldConfigs } = buildSubmissionPayload(
        fieldsRef.current,
        // SAFETY: `raw` holds the live `TValues` state from `form.store`.
        raw as TValues,
        requiredFieldsRef.current,
        preserveHiddenRef.current,
      );

      if (applyNormalizationToForm) {
        for (const field of visibleFieldConfigs) {
          if (
            field.normalize &&
            field.name in payload &&
            !Object.is(raw[field.name], payload[field.name])
          ) {
            writeFormField(field.name, payload[field.name]);
          }
        }
      }

      const fieldErrors: Record<string, string> = {};
      let formError: string | undefined;

      const validatorResults = await Promise.all(
        visibleFieldConfigs.map(async (field) => {
          if (!field.validator) {
            return { name: field.name, error: undefined };
          }

          const error = await runSingleFieldValidator(
            // SAFETY: Widened field config preserves `validator` signature for runtime dispatch.
            field as SchemaFormFieldConfig<SchemaFormValues>,
            payload[field.name],
            payload,
          );

          return { name: field.name, error };
        }),
      );

      for (const res of validatorResults) {
        if (res.error && !fieldErrors[res.name]) {
          fieldErrors[res.name] = res.error;
        }
      }

      // SAFETY: `payload` is normalized from `TValues`-shaped form values.
      let parsedData = payload as TValues;

      if (schemaRef.current) {
        const parsed = schemaRef.current.safeParse(payload);

        if (parsed.success) {
          // SAFETY: Successful `schemaRef.current.safeParse` validates output as `TValues`.
          parsedData = parsed.data as TValues;
        } else {
          const zodRes = validateWithZod(schemaRef.current, payload);

          for (const [key, msg] of Object.entries(zodRes.fieldErrors)) {
            const rootKey = key.split(".")[0] ?? key;

            if (hiddenFieldNames.has(rootKey)) {
              continue;
            }

            if (!fieldErrors[key]) {
              fieldErrors[key] = msg;
            }
          }

          formError = zodRes.formError;
        }
      }

      const hasErrors = Object.keys(fieldErrors).length > 0 || Boolean(formError);
      const prev = errorSnapshotRef.current;
      emitErrorSnapshot({
        errors: fieldErrors,
        formError,
        submitFailureCount: hasErrors ? prev.submitFailureCount + 1 : prev.submitFailureCount,
      });

      return { valid: !hasErrors, parsedData };
    },
    [emitErrorSnapshot, writeFormField],
  );

  const scheduleFieldValidation = React.useCallback(
    (name: string, debounceMs: number) => {
      clearDebounceTimer(name);

      if (debounceMs > 0) {
        const timer = setTimeout(() => {
          debounceTimersRef.current.delete(name);
          void validateSingleField(name);
        }, debounceMs);

        debounceTimersRef.current.set(name, timer);

        return;
      }

      void validateSingleField(name);
    },
    [clearDebounceTimer, validateSingleField],
  );

  const validate = React.useCallback(async (): Promise<boolean> => {
    clearDebounceTimer();
    const res = await runFullValidation(false);

    return res.valid;
  }, [clearDebounceTimer, runFullValidation]);

  const setFieldValue = React.useCallback(
    <K extends Extract<keyof TValues, string>>(name: K, value: TValues[K]) => {
      manuallyEditedRef.current.add(name);
      writeFormField(name, value);

      const snapshot: SchemaFormValues = {
        ...form.store.state.values,
        [name]: value,
      };

      const resetNames = applyDerivedAndCascade(name, snapshot);

      for (const resetName of resetNames) {
        clearDebounceTimer(resetName);

        if (errorSnapshotRef.current.errors[resetName]) {
          setFieldError(resetName, undefined);
        }
      }

      const fieldCfg = fieldsRef.current.find((f) => f.name === name);
      const effectiveTrigger = fieldCfg?.validatorTrigger ?? validatorTrigger;
      const effectiveReValidate = fieldCfg?.reValidateTrigger ?? reValidateTrigger;
      const debounceMs = fieldCfg?.validateDebounce ?? validateDebounce;

      const hasExistingError = Boolean(
        errorSnapshotRef.current.errors[name] || errorSnapshotRef.current.formError,
      );

      if (errorSnapshotRef.current.formError) {
        setFormError(undefined);
      }

      if (
        hasTriggerEvent(effectiveTrigger, "onChange") ||
        (hasExistingError && effectiveReValidate === "onChange")
      ) {
        scheduleFieldValidation(name, debounceMs);
      }
    },
    [
      applyDerivedAndCascade,
      clearDebounceTimer,
      reValidateTrigger,
      scheduleFieldValidation,
      setFieldError,
      setFormError,
      validateDebounce,
      validatorTrigger,
      writeFormField,
    ],
  );

  const getFieldValue = React.useCallback(
    <K extends Extract<keyof TValues, string>>(name: K): TValues[K] => {
      // SAFETY: Store value entry at `K` matches `TValues[K]`.
      return form.store.state.values[name] as TValues[K];
    },
    [form.store],
  );

  const setValues = React.useCallback(
    (nextValues: Partial<TValues>) => {
      for (const [key, val] of Object.entries(nextValues)) {
        manuallyEditedRef.current.add(key);
        writeFormField(key, val);
      }

      clearErrors();
    },
    [clearErrors, writeFormField],
  );

  const handleBlur = React.useCallback(
    (name: string) => {
      const cfg = fieldsRef.current.find((f) => f.name === name);

      if (cfg?.normalize) {
        const currentVal = form.store.state.values[name];
        // SAFETY: `cfg` corresponds to field `name`, whose value matches `TValues[K]`.
        const normalizedVal = cfg.normalize(currentVal as TValues[Extract<keyof TValues, string>]);

        if (!Object.is(currentVal, normalizedVal)) {
          writeFormField(name, normalizedVal);
          applyDerivedAndCascade(name, {
            ...form.store.state.values,
            [name]: normalizedVal,
          });
        }
      }

      clearDebounceTimer(name);
      const effectiveTrigger = cfg?.validatorTrigger ?? validatorTrigger;
      const effectiveReValidate = cfg?.reValidateTrigger ?? reValidateTrigger;
      const hasExistingError = Boolean(errorSnapshotRef.current.errors[name]);

      if (
        hasTriggerEvent(effectiveTrigger, "onBlur") ||
        (hasExistingError && effectiveReValidate === "onBlur")
      ) {
        void validateSingleField(name);
      }
    },
    [
      applyDerivedAndCascade,
      clearDebounceTimer,
      form.store,
      reValidateTrigger,
      validateSingleField,
      validatorTrigger,
      writeFormField,
    ],
  );

  const reset = React.useCallback(
    (nextValues?: Partial<TValues>) => {
      clearDebounceTimer();
      const target = mergeFieldDefaultValues(fieldsRef.current, nextValues ?? defaultValues);
      manuallyEditedRef.current = new Set(nextValues ? Object.keys(nextValues) : []);
      validationSeqRef.current = {};
      // Preserve initial defaultValues on TanStack FormApi so subsequent re-renders
      // while untouched don't revert freshly hydrated edit values back to defaults.
      // SAFETY: `target` merges `SchemaFormFieldConfig` defaults and `nextValues` matching `TValues`.
      form.reset(target as TValues, { keepDefaultValues: true });
      prevValuesRef.current = { ...target };
      emitErrorSnapshot({
        errors: {},
        formError: undefined,
        submitFailureCount: errorSnapshotRef.current.submitFailureCount,
      });
    },
    [clearDebounceTimer, defaultValues, emitErrorSnapshot, form],
  );

  const submit = React.useCallback(async (): Promise<boolean> => {
    clearDebounceTimer();
    const res = await runFullValidation(true);

    if (!res.valid) {
      return false;
    }

    setIsSubmitting(true);

    try {
      await onSubmitRef.current?.(res.parsedData);

      return true;
    } finally {
      setIsSubmitting(false);
    }
  }, [clearDebounceTimer, runFullValidation]);

  const meta = React.useMemo(
    () => ({
      // SAFETY: `options.schema` (`TSchema`) parses output typed as `TValues`.
      schema: schema as z.ZodType<TValues>,
      fields: normalizedFields,
      requiredFields,
      sections,
      validatorTrigger,
      reValidateTrigger,
      validateDebounce,
      subscribeValues,
      getValuesSnapshot,
      subscribeErrors,
      getErrorsSnapshot,
    }),
    [
      getErrorsSnapshot,
      getValuesSnapshot,
      normalizedFields,
      reValidateTrigger,
      requiredFields,
      schema,
      sections,
      subscribeErrors,
      subscribeValues,
      validateDebounce,
      validatorTrigger,
    ],
  );

  return React.useMemo<SchemaFormInstance<TValues>>(
    () => ({
      get values(): TValues {
        // SAFETY: `form.store.state.values` mirrors live `TValues` state.
        return form.store.state.values as TValues;
      },
      get errors(): Record<string, string> {
        return errorSnapshotRef.current.errors;
      },
      get formError(): string | undefined {
        return errorSnapshotRef.current.formError;
      },
      isSubmitting,
      get canSubmit(): boolean {
        const snap = errorSnapshotRef.current;

        return Object.keys(snap.errors).length === 0 && !snap.formError && !isSubmitting;
      },
      getValues: getValuesSnapshot,
      submit,
      reset,
      setFieldValue,
      getFieldValue,
      setValues,
      setFieldError,
      setErrors,
      setFormError,
      clearErrors,
      handleBlur,
      validate,
      validateField: validateSingleField,
      _meta: meta,
    }),
    [
      clearErrors,
      form.store,
      getFieldValue,
      getValuesSnapshot,
      handleBlur,
      isSubmitting,
      meta,
      reset,
      setErrors,
      setFieldError,
      setFieldValue,
      setFormError,
      setValues,
      submit,
      validate,
      validateSingleField,
    ],
  );
}
