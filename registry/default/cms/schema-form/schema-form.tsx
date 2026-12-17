"use client";

import * as React from "react";
import { CircleQuestionMarkIcon } from "@animateicons/react/lucide";
import { AlertCircleIcon, ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldDescription, FieldError, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAnimatedIcon } from "@/hooks/use-animated-icon";
import { cn, isDataRecord } from "@/lib/utils";
import { useSchemaFormConfig } from "./provider";
import type { z } from "zod";
import type {
  FieldUIConfig,
  InferSchemaValues,
  SchemaFormFieldConfig,
  SchemaFormFieldValue,
  SchemaFormInstance,
  SchemaFormProps,
  SchemaFormRendererProps,
  SchemaFormSection,
  SchemaFormValues,
  WidgetRegistry,
  WidgetSize,
} from "./types";
import { useSchemaForm } from "./use-schema-form";
import { evaluateFieldState, getDependencyFieldNames } from "./utils";
import { defaultWidgets } from "./widgets";

const GRID_COLUMNS_CLASS: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
};

const FIELD_SPAN_CLASS: Record<1 | 2 | 3, string> = {
  1: "",
  2: "md:col-span-2",
  3: "md:col-span-2 lg:col-span-3",
};

const FOOTER_ALIGN_CLASS: Record<"left" | "center" | "right", string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

function usesGroupLabel(widgetName: string, config: FieldUIConfig<SchemaFormValues>): boolean {
  if (
    widgetName === "radio" ||
    widgetName === "slider" ||
    widgetName === "file" ||
    widgetName === "image" ||
    widgetName === "array"
  ) {
    return true;
  }

  if (
    widgetName === "checkbox" &&
    ((config.options?.length ?? 0) > 0 ||
      Boolean(config.loadOptions) ||
      (isDataRecord(config.widgetProps) &&
        ("options" in config.widgetProps || "loadOptions" in config.widgetProps)))
  ) {
    return true;
  }

  return false;
}

function clampSpan(span: number | undefined, columns: 1 | 2 | 3): 1 | 2 | 3 {
  if (!span || span <= 1 || columns === 1) {
    return 1;
  }

  if (span >= 3 && columns === 3) {
    return 3;
  }

  return 2;
}

function useFieldNestedErrors<TValues extends SchemaFormValues>(
  form: SchemaFormInstance<TValues>,
  fieldName: string,
  enabled: boolean,
): Record<string, string> | undefined {
  const prefix = `${fieldName}.`;

  const serialized = React.useSyncExternalStore(
    form._meta.subscribeErrors,
    () => {
      if (!enabled) {
        return "";
      }

      const all = form._meta.getErrorsSnapshot().errors;
      const entries = Object.entries(all).filter(([k]) => k.startsWith(prefix));

      return entries.length > 0 ? JSON.stringify(entries) : "";
    },
    () => "",
  );

  return React.useMemo(() => {
    if (!serialized) {
      return undefined;
    }

    // SAFETY: `serialized` was produced via `JSON.stringify` from `Object.entries(errors)`.
    const entries = JSON.parse(serialized) as Array<[string, string]>;

    return Object.fromEntries(entries);
  }, [serialized]);
}

function useDependencyValuesSlice<TValues extends SchemaFormValues>(
  form: SchemaFormInstance<TValues>,
  depKeys: ReadonlyArray<string>,
  subscribeAllWhenEmpty: boolean,
): SchemaFormValues {
  const serialized = React.useSyncExternalStore(
    form._meta.subscribeValues,
    () => {
      const vals = form._meta.getValuesSnapshot();

      if (depKeys.length === 0) {
        return subscribeAllWhenEmpty ? JSON.stringify(vals) : "";
      }

      const picked: SchemaFormValues = {};

      for (const k of depKeys) {
        picked[k] = vals[k];
      }

      return JSON.stringify(picked);
    },
    () => "",
  );

  return React.useMemo(() => {
    if (!serialized) {
      return {};
    }

    // SAFETY: `serialized` was produced via `JSON.stringify` from `SchemaFormValues`.
    return JSON.parse(serialized) as SchemaFormValues;
  }, [serialized]);
}

interface SchemaFieldItemProps<TValues extends SchemaFormValues> {
  field: SchemaFormFieldConfig<TValues>;
  form: SchemaFormInstance<TValues>;
  formId: string;
  columns: 1 | 2 | 3;
  size: WidgetSize;
  formDisabled: boolean;
  mergedWidgets: WidgetRegistry;
}

function SchemaFieldItem<TValues extends SchemaFormValues>({
  field,
  form,
  formId,
  columns,
  size,
  formDisabled,
  mergedWidgets,
}: SchemaFieldItemProps<TValues>) {
  const fieldValue = React.useSyncExternalStore(
    form._meta.subscribeValues,
    () => form._meta.getValuesSnapshot()[field.name],
    () => form._meta.getValuesSnapshot()[field.name],
  );

  const errText = React.useSyncExternalStore(
    form._meta.subscribeErrors,
    () => form._meta.getErrorsSnapshot().errors[field.name],
    () => form._meta.getErrorsSnapshot().errors[field.name],
  );

  const evalStateKey = React.useSyncExternalStore(
    form._meta.subscribeValues,
    () => {
      const state = evaluateFieldState(
        field,
        form._meta.getValuesSnapshot(),
        form._meta.requiredFields,
      );

      return `${state.hidden ? 1 : 0}:${state.disabled ? 1 : 0}:${state.required ? 1 : 0}`;
    },
    () => "0:0:0",
  );

  const [hiddenFlag, disabledFlag, requiredFlag] = evalStateKey.split(":");
  const isHidden = hiddenFlag === "1";
  const isDisabled = disabledFlag === "1";
  const isRequired = requiredFlag === "1";

  const depKeys = React.useMemo(() => getDependencyFieldNames(field), [field]);
  const needsDepSlice = Boolean(field.loadOptions || field.render);

  const depValuesSlice = useDependencyValuesSlice(form, depKeys, Boolean(field.render));

  const nestedErrors = useFieldNestedErrors(
    form,
    field.name,
    (field.widget ?? "input") === "array",
  );

  const helpIcon = useAnimatedIcon({ initial: false, hover: true });

  // SAFETY: Widen `SchemaFormFieldConfig<TValues>` to its UI option surface for rendering controls.
  const cfg = field as FieldUIConfig<SchemaFormValues>;

  if (isHidden) {
    return null;
  }

  const fieldId = `${formId}-${field.name}`;
  const labelId = `${fieldId}-label`;
  const descId = cfg.description ? `${fieldId}-desc` : undefined;
  const errId = errText ? `${fieldId}-error` : undefined;
  const describedBy = [descId, errId].filter(Boolean).join(" ") || undefined;

  const fieldDisabled = formDisabled || isDisabled;
  const fieldReadOnly = Boolean(cfg.readOnly);
  const invalid = Boolean(errText);
  const widgetName = cfg.widget ?? "input";
  const resolvedSpan = clampSpan(cfg.span, columns);
  const Widget = mergedWidgets[widgetName] ?? defaultWidgets.input;

  const isGroupLabel =
    !cfg.render &&
    (Widget.labelMode === "group" ||
      (Widget.labelMode !== "control" && usesGroupLabel(widgetName, cfg)));

  const handleChange = (nextVal: SchemaFormFieldValue) => {
    form.setFieldValue(
      field.name,
      // SAFETY: Active widget produces values matching `TValues[field.name]`.
      nextVal as TValues[Extract<keyof TValues, string>],
    );
  };

  const handleBlur = () => {
    form.handleBlur(field.name);
  };

  let controlNode: React.ReactNode = null;

  if (cfg.render) {
    controlNode = cfg.render({
      id: fieldId,
      name: field.name,
      value: fieldValue,
      // SAFETY: `depValuesSlice` projects the requested dependency keys of `TValues`.
      values: needsDepSlice ? (depValuesSlice as TValues) : form.getValues(),
      disabled: fieldDisabled,
      readOnly: fieldReadOnly,
      invalid,
      error: errText,
      onChange: handleChange,
      onBlur: handleBlur,
    });
  } else {
    controlNode = (
      <Widget
        id={fieldId}
        labelId={labelId}
        name={field.name}
        value={fieldValue}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={fieldDisabled}
        readOnly={fieldReadOnly}
        invalid={invalid}
        describedBy={describedBy}
        size={size}
        ui={cfg}
        widgetProps={cfg.widgetProps}
        widgets={mergedWidgets}
        allValues={needsDepSlice ? depValuesSlice : undefined}
        dependencyKeys={depKeys}
        nestedErrors={nestedErrors}
      />
    );
  }

  const labelContent = (
    <>
      <span>{field.label}</span>
      {isRequired && (
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      )}
    </>
  );

  return (
    <Field
      data-invalid={invalid || undefined}
      data-disabled={fieldDisabled || undefined}
      className={cn("gap-1.5", FIELD_SPAN_CLASS[resolvedSpan])}
    >
      <div className="flex items-center gap-1.5">
        {isGroupLabel ? (
          <FieldTitle id={labelId}>{labelContent}</FieldTitle>
        ) : (
          <FieldLabel id={labelId} htmlFor={fieldId}>
            {labelContent}
          </FieldLabel>
        )}

        {cfg.tooltip && (
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label={`Help for ${field.label}`}
                  className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  {...helpIcon.triggerProps}
                />
              }
            >
              <CircleQuestionMarkIcon {...helpIcon.iconProps} size={14} className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent>{cfg.tooltip}</TooltipContent>
          </Tooltip>
        )}
      </div>

      {controlNode}

      {cfg.description && <FieldDescription id={descId}>{cfg.description}</FieldDescription>}

      {errText && <FieldError id={errId} errors={[{ message: errText }]} />}
    </Field>
  );
}

interface FieldGridBlockProps<TValues extends SchemaFormValues> {
  fields: ReadonlyArray<SchemaFormFieldConfig<TValues>>;
  form: SchemaFormInstance<TValues>;
  formId: string;
  columns: 1 | 2 | 3;
  size: WidgetSize;
  formDisabled: boolean;
  mergedWidgets: WidgetRegistry;
}

function FieldGridBlock<TValues extends SchemaFormValues>({
  fields,
  form,
  formId,
  columns,
  size,
  formDisabled,
  mergedWidgets,
}: FieldGridBlockProps<TValues>) {
  return (
    <div className={cn("grid gap-4", GRID_COLUMNS_CLASS[columns])}>
      {fields.map((field) => (
        <SchemaFieldItem
          key={field.name}
          field={field}
          form={form}
          formId={formId}
          columns={columns}
          size={size}
          formDisabled={formDisabled}
          mergedWidgets={mergedWidgets}
        />
      ))}
    </div>
  );
}

function SectionContainer<TValues extends SchemaFormValues>({
  section,
  fields,
  form,
  formId,
  columns,
  size,
  formDisabled,
  mergedWidgets,
}: {
  section: SchemaFormSection;
  fields: ReadonlyArray<SchemaFormFieldConfig<TValues>>;
  form: SchemaFormInstance<TValues>;
  formId: string;
  columns: 1 | 2 | 3;
  size: WidgetSize;
  formDisabled: boolean;
  mergedWidgets: WidgetRegistry;
}) {
  const [open, setOpen] = React.useState(section.defaultOpen ?? false);

  const hasVisibleField = React.useSyncExternalStore(
    form._meta.subscribeValues,
    () => {
      const vals = form._meta.getValuesSnapshot();

      return fields.some(
        (field) => !evaluateFieldState(field, vals, form._meta.requiredFields).hidden,
      );
    },
    () => fields.length > 0,
  );

  const failureSignal = React.useSyncExternalStore(
    form._meta.subscribeErrors,
    () => {
      const snap = form._meta.getErrorsSnapshot();
      const sectionHasError = fields.some((field) => Boolean(snap.errors[field.name]));

      return `${snap.submitFailureCount}:${sectionHasError ? 1 : 0}`;
    },
    () => "0:0",
  );

  const prevFailureRef = React.useRef(0);
  React.useEffect(() => {
    const [countStr, hasErrFlag] = failureSignal.split(":");
    const count = Number(countStr);

    if (count > prevFailureRef.current) {
      prevFailureRef.current = count;

      if (hasErrFlag === "1" && section.collapsible) {
        setOpen(true);
      }
    }
  }, [failureSignal, section.collapsible]);

  if (!hasVisibleField) {
    return null;
  }

  const grid = (
    <FieldGridBlock
      fields={fields}
      form={form}
      formId={formId}
      columns={columns}
      size={size}
      formDisabled={formDisabled}
      mergedWidgets={mergedWidgets}
    />
  );

  if (section.collapsible) {
    return (
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="rounded-xl border border-border/80 bg-muted/20"
      >
        <CollapsibleTrigger
          render={
            <button
              type="button"
              className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            />
          }
        >
          <div className="min-w-0 space-y-0.5">
            <div className="text-sm font-medium text-foreground">{section.title}</div>
            {section.description && (
              <div className="text-xs text-muted-foreground">{section.description}</div>
            )}
          </div>
          <ChevronDownIcon
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
              open && "rotate-180",
            )}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="border-t border-border/60 p-4">{grid}</CollapsibleContent>
      </Collapsible>
    );
  }

  return (
    <div className="space-y-3">
      <div className="border-b border-border/70 pb-1.5">
        <div className="text-sm font-semibold text-foreground">{section.title}</div>
        {section.description && (
          <div className="text-xs text-muted-foreground">{section.description}</div>
        )}
      </div>
      {grid}
    </div>
  );
}

function FormErrorBanner<TValues extends SchemaFormValues>({
  form,
}: {
  form: SchemaFormInstance<TValues>;
}) {
  const formError = React.useSyncExternalStore(
    form._meta.subscribeErrors,
    () => form._meta.getErrorsSnapshot().formError,
    () => form._meta.getErrorsSnapshot().formError,
  );

  if (!formError) {
    return null;
  }

  return (
    <div
      role="alert"
      data-slot="schema-form-error"
      className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
    >
      <AlertCircleIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{formError}</span>
    </div>
  );
}

function FormFooter<TValues extends SchemaFormValues>({
  form,
  isSubmitting,
  formDisabled,
  showCancel,
  onCancel,
  cancelText,
  submitText,
  buttonAlign,
  footer,
}: {
  form: SchemaFormInstance<TValues>;
  isSubmitting: boolean;
  formDisabled: boolean;
  showCancel: boolean;
  onCancel?: () => void;
  cancelText: React.ReactNode;
  submitText: React.ReactNode;
  buttonAlign: "left" | "center" | "right";
  footer?: SchemaFormRendererProps<TValues>["footer"];
}) {
  const canSubmit = React.useSyncExternalStore(
    form._meta.subscribeErrors,
    () => {
      const snap = form._meta.getErrorsSnapshot();

      return Object.keys(snap.errors).length === 0 && !snap.formError && !isSubmitting;
    },
    () => !isSubmitting,
  );

  return (
    <div
      data-slot="schema-form-footer"
      className={cn("flex flex-wrap items-center gap-2 pt-1", FOOTER_ALIGN_CLASS[buttonAlign])}
    >
      {footer ? (
        footer(form, {
          canSubmit,
          isSubmitting,
        })
      ) : (
        <>
          {showCancel && (
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>
              {cancelText}
            </Button>
          )}
          <Button type="submit" disabled={formDisabled} loading={isSubmitting}>
            {submitText}
          </Button>
        </>
      )}
    </div>
  );
}

interface SectionGroup<TValues> {
  section: SchemaFormSection;
  fields: SchemaFormFieldConfig<TValues>[];
}

export function SchemaFormRenderer<TValues extends SchemaFormValues = SchemaFormValues>({
  form,
  sections: propSections,
  columns: propColumns,
  size: propSize,
  submitText: propSubmitText,
  cancelText: propCancelText,
  showCancel: propShowCancel,
  onCancel,
  loading = false,
  disabled: propDisabled = false,
  card: propCard,
  cardTitle: propCardTitle,
  cardDescription: propCardDescription,
  buttonAlign: propButtonAlign,
  footer,
  hideFooter: propHideFooter,
  widgets: propWidgets,
  className,
}: SchemaFormRendererProps<TValues>) {
  const formId = React.useId();
  const providerConfig = useSchemaFormConfig();

  const columns = propColumns ?? providerConfig.columns ?? 1;
  const size = propSize ?? providerConfig.size ?? "default";
  const submitText = propSubmitText ?? providerConfig.submitText ?? "Submit";
  const cancelText = propCancelText ?? providerConfig.cancelText ?? "Cancel";
  const showCancel = propShowCancel ?? providerConfig.showCancel ?? false;
  const useCard = propCard ?? providerConfig.card ?? false;
  const cardTitle = propCardTitle ?? providerConfig.cardTitle;
  const cardDescription = propCardDescription ?? providerConfig.cardDescription;
  const buttonAlign = propButtonAlign ?? providerConfig.buttonAlign ?? "right";
  const hideFooter = propHideFooter ?? providerConfig.hideFooter ?? false;
  const sections = propSections ?? form._meta.sections;

  const mergedWidgets = React.useMemo<WidgetRegistry>(
    () => ({
      ...defaultWidgets,
      ...providerConfig.widgets,
      ...propWidgets,
    }),
    [propWidgets, providerConfig.widgets],
  );

  const isSubmitting = loading || form.isSubmitting;
  const formDisabled = propDisabled || isSubmitting;

  const submitFailureCount = React.useSyncExternalStore(
    form._meta.subscribeErrors,
    () => form._meta.getErrorsSnapshot().submitFailureCount,
    () => 0,
  );

  const lastFocusedFailureRef = React.useRef(0);

  React.useEffect(() => {
    if (submitFailureCount <= lastFocusedFailureRef.current) {
      return;
    }

    lastFocusedFailureRef.current = submitFailureCount;

    // Wait a frame so newly expanded collapsible sections mount their fields before focusing.
    const rafId = requestAnimationFrame(() => {
      const errorMap = form._meta.getErrorsSnapshot().errors;
      const firstField = form._meta.fields.find((f) => Boolean(errorMap[f.name]));

      if (!firstField) {
        return;
      }

      const targetEl = document.getElementById(`${formId}-${firstField.name}`);

      if (targetEl) {
        targetEl.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
        targetEl.focus?.();
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [form._meta, formId, submitFailureCount]);

  const { unsectionedFields, sectionGroups } = React.useMemo(() => {
    const allFields = form._meta.fields;

    if (!sections || sections.length === 0) {
      const emptyGroups: SectionGroup<TValues>[] = [];

      return {
        unsectionedFields: allFields,
        sectionGroups: emptyGroups,
      };
    }

    const sectionKeys = new Set(sections.map((s) => s.key));
    const unsectioned: SchemaFormFieldConfig<TValues>[] = [];
    const groupedMap = new Map<string, SchemaFormFieldConfig<TValues>[]>();

    for (const s of sections) {
      groupedMap.set(s.key, []);
    }

    for (const field of allFields) {
      if (field.section && sectionKeys.has(field.section)) {
        groupedMap.get(field.section)?.push(field);
      } else {
        unsectioned.push(field);
      }
    }

    const groups = sections
      .map((section) => ({
        section,
        fields: groupedMap.get(section.key) ?? [],
      }))
      .filter((group) => group.fields.length > 0);

    return { unsectionedFields: unsectioned, sectionGroups: groups };
  }, [form._meta.fields, sections]);

  const handleSubmit = React.useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void form.submit();
    },
    [form],
  );

  const formContent = (
    <form
      data-slot="schema-form"
      noValidate
      onSubmit={handleSubmit}
      className={cn("flex w-full flex-col gap-5", !useCard && className)}
    >
      <FormErrorBanner form={form} />

      {unsectionedFields.length > 0 && (
        <FieldGridBlock
          fields={unsectionedFields}
          form={form}
          formId={formId}
          columns={columns}
          size={size}
          formDisabled={formDisabled}
          mergedWidgets={mergedWidgets}
        />
      )}

      {sectionGroups.map(({ section, fields }) => (
        <SectionContainer
          key={section.key}
          section={section}
          fields={fields}
          form={form}
          formId={formId}
          columns={columns}
          size={size}
          formDisabled={formDisabled}
          mergedWidgets={mergedWidgets}
        />
      ))}

      {!hideFooter && (
        <FormFooter
          form={form}
          isSubmitting={isSubmitting}
          formDisabled={formDisabled}
          showCancel={showCancel}
          onCancel={onCancel}
          cancelText={cancelText}
          submitText={submitText}
          buttonAlign={buttonAlign}
          footer={footer}
        />
      )}
    </form>
  );

  if (!useCard) {
    return formContent;
  }

  return (
    <Card className={className}>
      {(cardTitle || cardDescription) && (
        <CardHeader>
          {cardTitle && <CardTitle>{cardTitle}</CardTitle>}
          {cardDescription && <CardDescription>{cardDescription}</CardDescription>}
        </CardHeader>
      )}
      <CardContent>{formContent}</CardContent>
    </Card>
  );
}

export function SchemaForm<
  TSchema extends z.ZodType = z.ZodType,
  TValues extends SchemaFormValues = InferSchemaValues<TSchema>,
>({
  schema,
  fieldsUI,
  sections,
  initialValues,
  validatorTrigger,
  reValidateTrigger,
  validateDebounce,
  preserveHiddenValues,
  onSubmit,
  onValuesChange,
  ...rendererProps
}: SchemaFormProps<TSchema, TValues>) {
  const providerConfig = useSchemaFormConfig();

  const form = useSchemaForm<TSchema, TValues>({
    schema,
    fieldsUI,
    sections,
    defaultValues: initialValues,
    validatorTrigger: validatorTrigger ?? providerConfig.validatorTrigger ?? "onSubmit",
    reValidateTrigger: reValidateTrigger ?? providerConfig.reValidateTrigger ?? "onChange",
    validateDebounce: validateDebounce ?? providerConfig.validateDebounce ?? 0,
    preserveHiddenValues: preserveHiddenValues ?? providerConfig.preserveHiddenValues ?? false,
    onSubmit,
    onValuesChange,
  });

  return <SchemaFormRenderer<TValues> form={form} sections={sections} {...rendererProps} />;
}
