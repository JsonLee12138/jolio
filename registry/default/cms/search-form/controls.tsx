"use client";

import * as React from "react";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker, DateRangePicker } from "@/components/ui/date-picker";
import { DateTimePicker, DateTimeRangePicker } from "@/components/ui/date-time-picker";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { isFunction, isNumber, isString } from "@/lib/utils";
import { dayjs, type DateLike } from "@/lib/date";
import type {
  SearchFieldConfig,
  SearchFieldNames,
  SearchFieldOption,
  SearchFieldOptionsSource,
  SearchFormAtom,
  SearchFormFieldValue,
  SearchFormValues,
} from "./types";
import { normalizeOptions, toScalarString } from "./utils";

interface ResolvedFieldOptionsResult {
  options: SearchFieldOption[];
  loading: boolean;
}

function toDateLike(val: SearchFormFieldValue): DateLike | null {
  if (isString(val) || isNumber(val) || val instanceof Date || dayjs.isDayjs(val)) {
    return val;
  }

  return null;
}

function toDateRangeTuple(val: SearchFormFieldValue): [DateLike | null, DateLike | null] | null {
  if (!Array.isArray(val)) {
    return null;
  }

  const items: ReadonlyArray<SearchFormAtom> = val;

  return [toDateLike(items[0]), toDateLike(items[1])];
}

function useResolvedFieldOptions(
  source: SearchFieldOptionsSource | undefined,
  fieldNames?: SearchFieldNames,
): ResolvedFieldOptionsResult {
  const [resolvedAsync, setResolvedAsync] = React.useState<{
    source: SearchFieldOptionsSource;
    items: ReadonlyArray<SearchFieldOption>;
  } | null>(null);

  React.useEffect(() => {
    if (!isFunction(source)) {
      return;
    }

    let cancelled = false;
    Promise.resolve(source())
      .then((res) => {
        if (!cancelled) {
          setResolvedAsync({ source, items: Array.isArray(res) ? res : [] });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setResolvedAsync({ source, items: [] });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [source]);

  const isAsync = isFunction(source);
  const loading = isAsync && resolvedAsync?.source !== source;

  const options = React.useMemo(() => {
    const raw = isAsync
      ? resolvedAsync?.source === source
        ? resolvedAsync.items
        : []
      : (source ?? []);

    return normalizeOptions(raw, fieldNames);
  }, [isAsync, source, resolvedAsync, fieldNames]);

  return { options, loading };
}

function MultiComboboxControl({
  fieldId,
  label,
  placeholder,
  emptyText,
  options,
  loadingOptions,
  disabled,
  value,
  onChange,
}: {
  fieldId: string;
  label: string;
  placeholder: string;
  emptyText?: React.ReactNode;
  options: ReadonlyArray<SearchFieldOption>;
  loadingOptions: boolean;
  disabled: boolean;
  value: SearchFormFieldValue;
  onChange: (value: SearchFormFieldValue) => void;
}): React.JSX.Element {
  const selectedIds = React.useMemo(
    () => (Array.isArray(value) ? value.map(toScalarString) : []),
    [value],
  );

  return (
    <Combobox
      multiple
      id={fieldId}
      options={options}
      loading={loadingOptions}
      disabled={disabled}
      placeholder={placeholder}
      emptyText={emptyText ?? "No options"}
      listAriaLabel={`${label} options`}
      value={selectedIds}
      onValueChange={(nextValues) => onChange(nextValues)}
    />
  );
}

function SingleComboboxControl({
  fieldId,
  label,
  placeholder,
  emptyText,
  options,
  loadingOptions,
  clearable,
  disabled,
  value,
  onChange,
}: {
  fieldId: string;
  label: string;
  placeholder: string;
  emptyText?: React.ReactNode;
  options: ReadonlyArray<SearchFieldOption>;
  loadingOptions: boolean;
  clearable: boolean;
  disabled: boolean;
  value: SearchFormFieldValue;
  onChange: (value: SearchFormFieldValue) => void;
}): React.JSX.Element {
  const rawScalar = toScalarString(value);
  const stringValue = rawScalar.length > 0 ? rawScalar : null;

  return (
    <Combobox
      id={fieldId}
      options={options}
      loading={loadingOptions}
      clearable={clearable}
      disabled={disabled}
      placeholder={placeholder}
      emptyText={emptyText ?? "No options"}
      listAriaLabel={`${label} options`}
      value={stringValue}
      onValueChange={(nextVal) => onChange(nextVal ?? undefined)}
      onClear={() => onChange(undefined)}
    />
  );
}

function SelectFieldControl({
  fieldId,
  labelId,
  label,
  placeholder,
  allLabel,
  options,
  loadingOptions,
  clearable,
  disabled,
  value,
  onChange,
}: {
  fieldId: string;
  labelId: string;
  label: string;
  placeholder: string;
  allLabel?: string;
  options: ReadonlyArray<SearchFieldOption>;
  loadingOptions: boolean;
  clearable: boolean;
  disabled: boolean;
  value: SearchFormFieldValue;
  onChange: (value: SearchFormFieldValue) => void;
}): React.JSX.Element {
  const rawSelectScalar = toScalarString(value);
  const stringValue = rawSelectScalar.length > 0 ? rawSelectScalar : null;

  const selectItems = React.useMemo(
    () => [
      ...(allLabel ? [{ value: "", label: allLabel }] : []),
      ...options.map((opt) => ({
        value: opt.value,
        label: opt.label,
        disabled: opt.disabled,
      })),
    ],
    [allLabel, options],
  );

  return (
    <Select
      data-slot="search-form-select"
      id={fieldId}
      options={selectItems}
      loading={loadingOptions}
      loadingText="Loading..."
      placeholder={placeholder}
      clearable={clearable}
      clearLabel={`Clear ${label}`}
      disabled={disabled}
      aria-labelledby={labelId}
      value={stringValue}
      onValueChange={(nextVal) => onChange(nextVal ? nextVal : undefined)}
      onClear={() => onChange(undefined)}
    />
  );
}

export interface SchemaFieldRendererProps<TValues extends SearchFormValues> {
  field: SearchFieldConfig<TValues>;
  fieldId: string;
  labelId: string;
  value: SearchFormFieldValue;
  values?: Partial<TValues>;
  formDisabled: boolean;
  onFieldChange: (name: Extract<keyof TValues, string>, value: SearchFormFieldValue) => void;
  setFieldValue: <K extends keyof TValues & string>(name: K, value: SearchFormFieldValue) => void;
}

function SchemaFieldControlInner<TValues extends SearchFormValues>({
  field,
  fieldId,
  labelId,
  value,
  values,
  formDisabled,
  onFieldChange,
  setFieldValue,
}: SchemaFieldRendererProps<TValues>): React.JSX.Element {
  const onChange = React.useCallback(
    (nextValue: SearchFormFieldValue) => onFieldChange(field.name, nextValue),
    [onFieldChange, field.name],
  );

  const disabled = Boolean(formDisabled || field.disabled);
  const clearable = field.clearable ?? field.defaultValue === undefined;

  const defaultPlaceholder =
    field.type === "input" || field.type === "number"
      ? `Enter ${field.label.toLowerCase()}`
      : `Select ${field.label.toLowerCase()}`;

  const placeholder = field.placeholder ?? defaultPlaceholder;

  const optionsSource =
    field.type === "select" || field.type === "combobox" || field.type === "custom"
      ? field.options
      : undefined;

  const fieldNames =
    field.type === "select" || field.type === "combobox" || field.type === "custom"
      ? field.fieldNames
      : undefined;

  const { options, loading: loadingOptions } = useResolvedFieldOptions(optionsSource, fieldNames);

  switch (field.type) {
    case "input": {
      return (
        <Input
          id={fieldId}
          value={toScalarString(value)}
          placeholder={placeholder}
          clearable={clearable}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          onClear={() => onChange("")}
          {...field.inputProps}
        />
      );
    }

    case "number": {
      return (
        <Input
          id={fieldId}
          type="number"
          min={field.min}
          max={field.max}
          step={field.step}
          value={toScalarString(value)}
          placeholder={placeholder}
          clearable={clearable}
          disabled={disabled}
          onChange={(event) => {
            const raw = event.target.value;
            onChange(raw === "" ? undefined : Number(raw));
          }}
          onClear={() => onChange(undefined)}
          {...field.inputProps}
        />
      );
    }

    case "number-range": {
      const tuple = Array.isArray(value) ? value : [undefined, undefined];
      const startVal = tuple[0] !== undefined && tuple[0] !== null ? String(tuple[0]) : "";
      const endVal = tuple[1] !== undefined && tuple[1] !== null ? String(tuple[1]) : "";

      const updateBound = (index: 0 | 1, raw: string) => {
        const parsed = raw === "" ? undefined : Number(raw);

        const next: [number | undefined, number | undefined] = [
          index === 0 ? parsed : isNumber(tuple[0]) ? tuple[0] : undefined,
          index === 1 ? parsed : isNumber(tuple[1]) ? tuple[1] : undefined,
        ];

        onChange(next[0] === undefined && next[1] === undefined ? undefined : next);
      };

      return (
        <div className="flex items-center gap-1.5">
          <Input
            id={fieldId}
            type="number"
            min={field.min}
            max={field.max}
            step={field.step}
            value={startVal}
            placeholder={field.startPlaceholder ?? "Min"}
            aria-label={`${field.label} minimum`}
            clearable={clearable}
            disabled={disabled}
            onChange={(event) => updateBound(0, event.target.value)}
            onClear={() => updateBound(0, "")}
          />
          <span className="shrink-0 text-xs text-muted-foreground" aria-hidden="true">
            {field.separator ?? "-"}
          </span>
          <Input
            id={`${fieldId}-end`}
            type="number"
            min={field.min}
            max={field.max}
            step={field.step}
            value={endVal}
            placeholder={field.endPlaceholder ?? "Max"}
            aria-label={`${field.label} maximum`}
            clearable={clearable}
            disabled={disabled}
            onChange={(event) => updateBound(1, event.target.value)}
            onClear={() => updateBound(1, "")}
          />
        </div>
      );
    }

    case "select": {
      return (
        <SelectFieldControl
          fieldId={fieldId}
          labelId={labelId}
          label={field.label}
          placeholder={placeholder}
          allLabel={field.allLabel}
          options={options}
          loadingOptions={loadingOptions}
          clearable={clearable}
          disabled={disabled}
          value={value}
          onChange={onChange}
        />
      );
    }

    case "combobox": {
      if (field.multiple) {
        return (
          <MultiComboboxControl
            fieldId={fieldId}
            label={field.label}
            placeholder={placeholder}
            emptyText={field.emptyText}
            options={options}
            loadingOptions={loadingOptions}
            disabled={disabled}
            value={value}
            onChange={onChange}
          />
        );
      }

      return (
        <SingleComboboxControl
          fieldId={fieldId}
          label={field.label}
          placeholder={placeholder}
          emptyText={field.emptyText}
          options={options}
          loadingOptions={loadingOptions}
          clearable={clearable}
          disabled={disabled}
          value={value}
          onChange={onChange}
        />
      );
    }

    case "date": {
      const baseProps = {
        ...field.pickerProps,
        id: fieldId,
        type: field.pickerType,
        format: field.format,
        shortcuts: field.shortcuts,
        placeholder,
        clearable,
        disabled,
        className: "w-full",
        value: toDateLike(value),
      };

      return field.valueFormat ? (
        <DatePicker
          {...baseProps}
          valueFormat={field.valueFormat}
          onChange={(next) => onChange(next)}
        />
      ) : (
        <DatePicker {...baseProps} onChange={(next) => onChange(next)} />
      );
    }

    case "date-range": {
      const baseProps = {
        ...field.pickerProps,
        id: fieldId,
        type: field.pickerType,
        format: field.format,
        shortcuts: field.shortcuts,
        startPlaceholder: field.startPlaceholder ?? "Start date",
        endPlaceholder: field.endPlaceholder ?? "End date",
        clearable,
        disabled,
        className: "w-full",
        value: toDateRangeTuple(value),
      };

      return field.valueFormat ? (
        <DateRangePicker
          {...baseProps}
          valueFormat={field.valueFormat}
          onChange={(next) => onChange(next)}
        />
      ) : (
        <DateRangePicker {...baseProps} onChange={(next) => onChange(next)} />
      );
    }

    case "datetime": {
      const baseProps = {
        ...field.pickerProps,
        id: fieldId,
        format: field.format,
        shortcuts: field.shortcuts,
        placeholder,
        clearable,
        disabled,
        className: "w-full",
        value: toDateLike(value),
      };

      return field.valueFormat ? (
        <DateTimePicker
          {...baseProps}
          valueFormat={field.valueFormat}
          onChange={(next) => onChange(next)}
        />
      ) : (
        <DateTimePicker {...baseProps} onChange={(next) => onChange(next)} />
      );
    }

    case "datetime-range": {
      const baseProps = {
        ...field.pickerProps,
        id: fieldId,
        format: field.format,
        shortcuts: field.shortcuts,
        startPlaceholder: field.startPlaceholder ?? "Start date & time",
        endPlaceholder: field.endPlaceholder ?? "End date & time",
        clearable,
        disabled,
        className: "w-full",
        value: toDateRangeTuple(value),
      };

      return field.valueFormat ? (
        <DateTimeRangePicker
          {...baseProps}
          valueFormat={field.valueFormat}
          onChange={(next) => onChange(next)}
        />
      ) : (
        <DateTimeRangePicker {...baseProps} onChange={(next) => onChange(next)} />
      );
    }

    case "switch": {
      const checked = Boolean(value);

      return (
        <div className="flex h-8 items-center gap-2">
          <Switch
            id={fieldId}
            checked={checked}
            disabled={disabled}
            onCheckedChange={(nextChecked) => onChange(nextChecked)}
          />
          {(field.checkedLabel || field.uncheckedLabel) && (
            <span className="text-sm text-muted-foreground">
              {checked ? field.checkedLabel : field.uncheckedLabel}
            </span>
          )}
        </div>
      );
    }

    case "custom": {
      return (
        <>
          {field.render({
            value,
            onChange,
            values: values ?? {},
            setFieldValue,
            field,
            id: fieldId,
            placeholder,
            clearable,
            disabled,
            options,
            loadingOptions,
          })}
        </>
      );
    }
  }
}

// SAFETY: `React.memo` preserves the generic call signature of `SchemaFieldControlInner`.
export const SchemaFieldControl = React.memo(
  SchemaFieldControlInner,
) as typeof SchemaFieldControlInner;
