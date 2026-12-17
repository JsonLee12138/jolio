"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, Trash2Icon } from "@animateicons/react/lucide";
import { FileUpload, type UploadFileItem } from "@/components/cms/file-upload";
import { TreeSelect } from "@/components/cms/tree-select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckboxGroup } from "@/components/ui/checkbox-group";
import { Combobox } from "@/components/ui/combobox";
import { DatePicker, DateRangePicker } from "@/components/ui/date-picker";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { Field, FieldError, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup } from "@/components/ui/radio-group";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAnimatedIcon, type AnimatedIconProps } from "@/hooks/use-animated-icon";
import { PlusIcon } from "@/lib/animated-icons";
import { dayjs, type DateLike } from "@/lib/date";
import { isOptionPrimitive, type NormalizedOption, type OptionPrimitive } from "@/lib/options";
import { cn, isBoolean, isDataRecord, isNumber, isString } from "@/lib/utils";
import type {
  BuiltInWidgetPropsMap,
  BuiltInWidgetType,
  FieldOption,
  SchemaFormAtom,
  SchemaFormFieldConfig,
  SchemaFormFieldValue,
  SchemaFormRow,
  SchemaFormValues,
  WidgetComponent,
  WidgetProps,
  WidgetRegistry,
} from "./types";

interface FieldOptionsResult {
  options: ReadonlyArray<FieldOption>;
  loading: boolean;
}

const ARRAY_GRID_COLUMNS_CLASS: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
};

function formatPrimitiveValue(val: SchemaFormFieldValue): string {
  if (isString(val)) {
    return val;
  }

  if (isNumber(val)) {
    return Number.isNaN(val) ? "" : String(val);
  }

  if (isBoolean(val)) {
    return String(val);
  }

  return "";
}

function toDateLike(val: SchemaFormFieldValue): DateLike | null {
  if (isString(val) || isNumber(val) || val instanceof Date || dayjs.isDayjs(val)) {
    return val;
  }

  return null;
}

function isSchemaRow(val: SchemaFormFieldValue): val is SchemaFormRow {
  return (
    isDataRecord(val) &&
    !(val instanceof Date) &&
    !(val instanceof Blob) &&
    !("status" in val && "name" in val)
  );
}

function isFieldValueArray(
  val: SchemaFormFieldValue,
): val is ReadonlyArray<SchemaFormAtom | SchemaFormRow> {
  return Array.isArray(val);
}

function toRowCellValue(val: SchemaFormFieldValue): SchemaFormAtom | ReadonlyArray<SchemaFormAtom> {
  if (isFieldValueArray(val)) {
    return val.filter((item): item is SchemaFormAtom => !isSchemaRow(item));
  }

  return isSchemaRow(val) ? undefined : val;
}

function serializeDeps(
  allValues: SchemaFormValues | undefined,
  dependencyKeys: ReadonlyArray<string> | undefined,
): string {
  if (!dependencyKeys || dependencyKeys.length === 0) {
    return "__static__";
  }

  return JSON.stringify(dependencyKeys.map((key) => allValues?.[key]));
}

function useFieldOptions(
  staticOptions: ReadonlyArray<FieldOption> | undefined,
  loadOptions: ((values: SchemaFormValues) => Promise<ReadonlyArray<FieldOption>>) | undefined,
  allValues: SchemaFormValues | undefined,
  dependencyKeys: ReadonlyArray<string> | undefined,
): FieldOptionsResult {
  const depSignature = serializeDeps(allValues, dependencyKeys);
  const loadOptionsRef = React.useRef(loadOptions);
  const allValuesRef = React.useRef(allValues);

  React.useLayoutEffect(() => {
    loadOptionsRef.current = loadOptions;
    allValuesRef.current = allValues;
  });

  const hasLoader = Boolean(loadOptions);

  const [asyncResult, setAsyncResult] = React.useState<{
    signature: string;
    items: ReadonlyArray<FieldOption>;
  } | null>(null);

  React.useEffect(() => {
    const loader = loadOptionsRef.current;

    if (!loader) {
      return;
    }

    let cancelled = false;
    Promise.resolve(loader(allValuesRef.current ?? {}))
      .then((items) => {
        if (!cancelled) {
          setAsyncResult({
            signature: depSignature,
            items: Array.isArray(items) ? items : [],
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAsyncResult({ signature: depSignature, items: [] });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hasLoader, depSignature]);

  if (!hasLoader) {
    return { options: staticOptions ?? [], loading: false };
  }

  if (asyncResult?.signature === depSignature) {
    return { options: asyncResult.items, loading: false };
  }

  return { options: staticOptions ?? [], loading: true };
}

function InputWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  invalid,
  describedBy,
  ui,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["input"]` for `InputWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["input"] | undefined;

  return (
    <Input
      type="text"
      placeholder={ui.placeholder}
      clearable={ui.clearable ?? false}
      {...extraProps}
      id={id}
      value={formatPrimitiveValue(value)}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onChange={(event) => onChange(event.target.value)}
      onClear={() => {
        onChange("");
        extraProps?.onClear?.();
      }}
      onBlur={onBlur}
    />
  );
}

function PasswordWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  invalid,
  describedBy,
  ui,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["password"]` for `PasswordWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["password"] | undefined;

  return (
    <Input
      placeholder={ui.placeholder}
      clearable={ui.clearable ?? false}
      passwordToggle
      {...extraProps}
      id={id}
      type="password"
      value={formatPrimitiveValue(value)}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onChange={(event) => onChange(event.target.value)}
      onClear={() => {
        onChange("");
        extraProps?.onClear?.();
      }}
      onBlur={onBlur}
    />
  );
}

function TextareaWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  invalid,
  describedBy,
  ui,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["textarea"]` for `TextareaWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["textarea"] | undefined;

  return (
    <Textarea
      rows={ui.rows ?? 3}
      placeholder={ui.placeholder}
      {...extraProps}
      id={id}
      value={formatPrimitiveValue(value)}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
    />
  );
}

function NumberWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  invalid,
  describedBy,
  ui,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["number"]` for `NumberWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["number"] | undefined;

  return (
    <Input
      min={ui.min}
      max={ui.max}
      step={ui.step}
      placeholder={ui.placeholder}
      {...extraProps}
      id={id}
      type="number"
      value={formatPrimitiveValue(value)}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onChange={(event) => {
        const raw = event.target.value;

        if (raw === "") {
          onChange(undefined);

          return;
        }

        const num = Number(raw);
        onChange(Number.isNaN(num) ? undefined : num);
      }}
      onClear={() => {
        onChange(undefined);
        extraProps?.onClear?.();
      }}
      onBlur={onBlur}
    />
  );
}

function SelectWidget({
  id,
  labelId,
  name,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  invalid,
  describedBy,
  ui,
  size,
  widgetProps,
  allValues,
  dependencyKeys,
}: WidgetProps<SchemaFormFieldValue>) {
  const { options, loading } = useFieldOptions(
    ui.options,
    ui.loadOptions,
    allValues,
    dependencyKeys,
  );

  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["select"]` for `SelectWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["select"] | undefined;

  const {
    multiple: extraMultiple,
    maxTagCount,
    renderLabel,
    renderTag,
    renderMaxTag,
    options: extraOptions,
    loadOptions: extraLoadOptions,
    loading: extraLoading,
    placeholder: extraPlaceholder,
    clearable: extraClearable,
    clearLabel: extraClearLabel,
    size: extraSize,
    onClear: extraOnClear,
    triggerProps,
    ...restExtraProps
  } = extraProps ?? {};

  const fieldLabel = ui.label ?? name;
  const resolvedOptions = extraOptions ?? options;
  const resolvedMultiple = extraMultiple ?? ui.multiple ?? false;
  const resolvedClearable = extraClearable ?? ui.clearable ?? false;
  const resolvedSize = extraSize ?? (size === "sm" ? "sm" : "default");
  const isInitialLoading = loading && !Array.isArray(extraOptions) && options.length === 0;

  const resolvedPlaceholder = isInitialLoading
    ? "Loading..."
    : (extraPlaceholder ?? ui.placeholder ?? `Select ${fieldLabel}`);

  const resolvedClearLabel = extraClearLabel ?? `Clear ${fieldLabel}`;
  const resolvedTriggerProps = { ...triggerProps, "aria-labelledby": labelId };

  if (resolvedMultiple) {
    const selectedValues = Array.isArray(value) ? value.filter(isOptionPrimitive) : [];

    // SAFETY: In `multiple` mode `renderLabel` accepts `NormalizedOption[]`.
    const multiRenderLabel = renderLabel as
      | ((opts: Array<NormalizedOption<OptionPrimitive>>) => React.ReactNode)
      | undefined;

    return (
      <Select
        {...restExtraProps}
        multiple
        options={resolvedOptions}
        loadOptions={extraLoadOptions}
        loading={extraLoading ?? loading}
        size={resolvedSize}
        placeholder={resolvedPlaceholder}
        clearable={resolvedClearable}
        clearLabel={resolvedClearLabel}
        maxTagCount={maxTagCount}
        renderTag={renderTag}
        renderMaxTag={renderMaxTag}
        renderLabel={multiRenderLabel}
        triggerProps={resolvedTriggerProps}
        data-slot="schema-form-select"
        id={id}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        value={selectedValues}
        onValueChange={(nextValues) => {
          onChange(nextValues);
          onBlur();
        }}
        onClear={() => {
          onChange([]);
          extraOnClear?.();
        }}
      />
    );
  }

  const singleValue = isOptionPrimitive(value) ? value : null;

  // SAFETY: In single mode `renderLabel` accepts a single `NormalizedOption`.
  const singleRenderLabel = renderLabel as
    | ((opt: NormalizedOption<OptionPrimitive>) => React.ReactNode)
    | undefined;

  return (
    <Select
      {...restExtraProps}
      options={resolvedOptions}
      loadOptions={extraLoadOptions}
      loading={extraLoading ?? loading}
      size={resolvedSize}
      placeholder={resolvedPlaceholder}
      clearable={resolvedClearable}
      clearLabel={resolvedClearLabel}
      renderLabel={singleRenderLabel}
      triggerProps={resolvedTriggerProps}
      data-slot="schema-form-select"
      id={id}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      value={singleValue}
      onValueChange={(nextVal) => {
        onChange(nextVal ?? undefined);
        onBlur();
      }}
      onClear={() => {
        onChange(undefined);
        extraOnClear?.();
      }}
    />
  );
}

function ComboboxWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  invalid,
  describedBy,
  ui,
  widgetProps,
  allValues,
  dependencyKeys,
}: WidgetProps<SchemaFormFieldValue>) {
  const { options, loading } = useFieldOptions(
    ui.options,
    ui.loadOptions,
    allValues,
    dependencyKeys,
  );

  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["combobox"]` for `ComboboxWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["combobox"] | undefined;

  const {
    multiple: extraMultiple,
    maxTagCount,
    renderTag,
    renderMaxTag,
    options: extraOptions,
    loadOptions: extraLoadOptions,
    loading: extraLoading,
    placeholder: extraPlaceholder,
    clearable: extraClearable,
    listAriaLabel,
    onClear: extraOnClear,
    ...restExtraProps
  } = extraProps ?? {};

  const resolvedOptions = extraOptions ?? options;
  const resolvedMultiple = extraMultiple ?? ui.multiple ?? false;
  const resolvedPlaceholder = extraPlaceholder ?? ui.placeholder ?? `Select ${ui.label}`;
  const resolvedClearable = extraClearable ?? ui.clearable ?? true;
  const resolvedListAriaLabel = listAriaLabel ?? `${ui.label} options`;

  if (resolvedMultiple) {
    const selectedValues = Array.isArray(value) ? value.filter(isOptionPrimitive) : [];

    return (
      <Combobox
        {...restExtraProps}
        multiple
        options={resolvedOptions}
        loadOptions={extraLoadOptions}
        loading={extraLoading ?? loading}
        placeholder={resolvedPlaceholder}
        clearable={resolvedClearable}
        listAriaLabel={resolvedListAriaLabel}
        maxTagCount={maxTagCount}
        renderTag={renderTag}
        renderMaxTag={renderMaxTag}
        id={id}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onBlur={onBlur}
        value={selectedValues}
        onValueChange={(nextValues) => {
          onChange(nextValues);
        }}
        onClear={() => {
          onChange([]);
          extraOnClear?.();
        }}
      />
    );
  }

  const singleValue = isOptionPrimitive(value) ? value : null;

  return (
    <Combobox
      {...restExtraProps}
      options={resolvedOptions}
      loadOptions={extraLoadOptions}
      loading={extraLoading ?? loading}
      placeholder={resolvedPlaceholder}
      clearable={resolvedClearable}
      listAriaLabel={resolvedListAriaLabel}
      id={id}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onBlur={onBlur}
      value={singleValue}
      onValueChange={(nextVal) => {
        onChange(nextVal ?? undefined);
      }}
      onClear={() => {
        onChange(undefined);
        extraOnClear?.();
      }}
    />
  );
}

function RadioWidget({
  id,
  labelId,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
  describedBy,
  ui,
  widgetProps,
  allValues,
  dependencyKeys,
}: WidgetProps<SchemaFormFieldValue>) {
  const { options, loading } = useFieldOptions(
    ui.options,
    ui.loadOptions,
    allValues,
    dependencyKeys,
  );

  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["radio"]` for `RadioWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["radio"] | undefined;

  const {
    options: extraOptions,
    loading: extraLoading,
    className,
    ...restExtraProps
  } = extraProps ?? {};

  return (
    <RadioGroup
      orientation="horizontal"
      {...restExtraProps}
      options={extraOptions ?? options}
      loading={extraLoading ?? loading}
      className={cn(extraProps?.optionType === "button" ? undefined : "pt-1", className)}
      id={id}
      aria-labelledby={labelId}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      disabled={disabled}
      value={isOptionPrimitive(value) ? value : undefined}
      onValueChange={(nextVal) => {
        onChange(nextVal);
        onBlur();
      }}
    />
  );
}

function CheckboxWidget({
  id,
  labelId,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
  describedBy,
  ui,
  widgetProps,
  allValues,
  dependencyKeys,
}: WidgetProps<SchemaFormFieldValue>) {
  const { options, loading } = useFieldOptions(
    ui.options,
    ui.loadOptions,
    allValues,
    dependencyKeys,
  );

  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["checkbox"]` for `CheckboxWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["checkbox"] | undefined;

  const {
    label,
    labelClassName,
    wrapperClassName,
    options: extraOptions,
    loadOptions: extraLoadOptions,
    loading: extraLoading,
    loadingText,
    emptyText,
    fieldNames,
    filterOption,
    orientation,
    showCheckAll,
    checkAllLabel,
    renderOption,
    itemClassName,
    className,
    ...singleCheckboxRest
  } = extraProps ?? {};

  const hasGroupOptions =
    (ui.options?.length ?? 0) > 0 ||
    extraOptions !== undefined ||
    Boolean(ui.loadOptions) ||
    Boolean(extraLoadOptions);

  if (!hasGroupOptions) {
    return (
      <Checkbox
        label={label ?? ui.placeholder}
        labelClassName={labelClassName}
        wrapperClassName={cn("pt-1", wrapperClassName)}
        className={className}
        {...singleCheckboxRest}
        id={id}
        checked={Boolean(value)}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onCheckedChange={(checked) => {
          onChange(Boolean(checked));
          onBlur();
        }}
      />
    );
  }

  const selectedValues = Array.isArray(value) ? value.filter(isOptionPrimitive) : [];

  return (
    <CheckboxGroup
      orientation={orientation ?? "horizontal"}
      options={extraOptions ?? options}
      loadOptions={extraLoadOptions}
      loading={extraLoading ?? loading}
      loadingText={loadingText}
      emptyText={emptyText}
      fieldNames={fieldNames}
      filterOption={filterOption}
      showCheckAll={showCheckAll}
      checkAllLabel={checkAllLabel}
      renderOption={renderOption}
      itemClassName={itemClassName}
      className={cn("pt-1", className)}
      id={id}
      disabled={disabled}
      aria-labelledby={labelId}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      value={selectedValues}
      onValueChange={(nextValues) => {
        onChange(nextValues);
        onBlur();
      }}
    />
  );
}

function SwitchWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
  describedBy,
  ui,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["switch"]` for `SwitchWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["switch"] | undefined;

  return (
    <div className="flex min-h-8 items-center gap-2.5">
      <Switch
        {...extraProps}
        id={id}
        checked={Boolean(value)}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onCheckedChange={(checked) => {
          onChange(Boolean(checked));
          onBlur();
        }}
      />
      {ui.placeholder && <span className="text-sm text-muted-foreground">{ui.placeholder}</span>}
    </div>
  );
}

function DateWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  invalid,
  describedBy,
  ui,
  size,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["date"]` for `DateWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["date"] | undefined;
  const resolvedValueFormat = extraProps?.valueFormat ?? "string";

  return (
    <DatePicker
      size={size}
      format={ui.dateFormat}
      placeholder={ui.placeholder ?? `Select ${ui.label}`}
      clearable={ui.clearable ?? true}
      {...extraProps}
      id={id}
      value={toDateLike(value)}
      valueFormat={resolvedValueFormat}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onChange={(nextVal) => {
        onChange(nextVal ?? undefined);
        onBlur();
      }}
      onClear={() => {
        onChange(undefined);
        extraProps?.onClear?.();
      }}
    />
  );
}

function DateTimeWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  invalid,
  describedBy,
  ui,
  size,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["datetime"]` for `DateTimeWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["datetime"] | undefined;
  const resolvedValueFormat = extraProps?.valueFormat ?? "string";

  return (
    <DateTimePicker
      size={size}
      format={ui.dateFormat}
      placeholder={ui.placeholder ?? `Select ${ui.label}`}
      clearable={ui.clearable ?? true}
      {...extraProps}
      id={id}
      value={toDateLike(value)}
      valueFormat={resolvedValueFormat}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onChange={(nextVal) => {
        onChange(nextVal ?? undefined);
        onBlur();
      }}
      onClear={() => {
        onChange(undefined);
        extraProps?.onClear?.();
      }}
    />
  );
}

function DateRangeWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  invalid,
  describedBy,
  ui,
  size,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["dateRange"]` for `DateRangeWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["dateRange"] | undefined;
  const resolvedValueFormat = extraProps?.valueFormat ?? "string";

  const tupleVal: [DateLike | null, DateLike | null] | null = Array.isArray(value)
    ? [toDateLike(value[0]), toDateLike(value[1])]
    : null;

  return (
    <DateRangePicker
      size={size}
      format={ui.dateFormat}
      clearable={ui.clearable ?? true}
      {...extraProps}
      id={id}
      value={tupleVal}
      valueFormat={resolvedValueFormat}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onChange={(nextVal) => {
        if (!nextVal || (!nextVal[0] && !nextVal[1])) {
          onChange(undefined);
        } else {
          onChange([nextVal[0], nextVal[1]]);
        }

        onBlur();
      }}
      onClear={() => {
        onChange(undefined);
        extraProps?.onClear?.();
      }}
    />
  );
}

function SliderWidget({
  id,
  labelId,
  value,
  onChange,
  onBlur,
  disabled,
  describedBy,
  ui,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["slider"]` for `SliderWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["slider"] | undefined;
  const { showValue = true, formatValue, ...sliderRest } = extraProps ?? {};

  const min = sliderRest.min ?? ui.min ?? 0;
  const max = sliderRest.max ?? ui.max ?? 100;
  const step = sliderRest.step ?? ui.step ?? 1;
  const numericVal = isNumber(value) && !Number.isNaN(value) ? value : min;

  return (
    <div id={id} className="flex min-h-8 items-center gap-3">
      <Slider
        {...sliderRest}
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        value={[numericVal]}
        onValueChange={(next) => {
          const val = Array.isArray(next) ? next[0] : next;

          if (isNumber(val)) {
            onChange(val);
          }
        }}
        onValueCommitted={() => onBlur()}
      />
      {showValue && (
        <span className="w-10 shrink-0 text-right text-xs font-medium text-muted-foreground tabular-nums">
          {formatValue ? formatValue(numericVal) : numericVal}
        </span>
      )}
    </div>
  );
}

function FileWidget({
  id,
  labelId,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
  describedBy,
  ui,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: `FileWidget` receives `UploadFileItem[]` from `FileUpload` state.
  const files = Array.isArray(value) ? (value as UploadFileItem[]) : [];
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["file"]` for `FileWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["file"] | undefined;

  return (
    <FileUpload
      variant="list"
      multiple={ui.multiple}
      {...ui.uploadProps}
      {...extraProps}
      id={id}
      disabled={disabled}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      value={files}
      onChange={(nextFiles) => {
        onChange(nextFiles);
        onBlur();
      }}
    />
  );
}

function ImageWidget({
  id,
  labelId,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
  describedBy,
  ui,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: `ImageWidget` receives `UploadFileItem[]` from `FileUpload` state.
  const files = Array.isArray(value) ? (value as UploadFileItem[]) : [];
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["image"]` for `ImageWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["image"] | undefined;

  return (
    <FileUpload
      variant="image-card"
      accept="image/*"
      multiple={ui.multiple}
      {...ui.uploadProps}
      {...extraProps}
      id={id}
      disabled={disabled}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      value={files}
      onChange={(nextFiles) => {
        onChange(nextFiles);
        onBlur();
      }}
    />
  );
}

function TreeSelectWidget({
  id,
  labelId,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
  describedBy,
  ui,
  widgetProps,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["treeSelect"]` for `TreeSelectWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["treeSelect"] | undefined;

  return (
    <TreeSelect
      data={ui.treeData ?? []}
      multiple={ui.multiple}
      checkStrictly={ui.treeCheckStrictly}
      showPath={ui.treeShowPath}
      searchable={ui.searchable ?? true}
      clearable={ui.clearable ?? true}
      placeholder={ui.placeholder ?? `Select ${ui.label}`}
      {...extraProps}
      id={id}
      disabled={disabled}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      value={
        Array.isArray(value) ? value.map(formatPrimitiveValue) : isString(value) ? value : undefined
      }
      onChange={(nextVal) => {
        onChange(nextVal);
        onBlur();
      }}
    />
  );
}

function buildEmptyArrayItem(
  itemFields: ReadonlyArray<SchemaFormFieldConfig<SchemaFormValues>>,
): SchemaFormRow {
  const entry: SchemaFormRow = {};

  for (const sub of itemFields) {
    if ("defaultValue" in sub && sub.defaultValue !== undefined) {
      entry[sub.name] = toRowCellValue(sub.defaultValue);
    }
  }

  return entry;
}

function isGroupSubWidget(sub: SchemaFormFieldConfig<SchemaFormValues>): boolean {
  const w = sub.widget ?? "input";

  if (w === "radio" || w === "slider" || w === "file" || w === "image") {
    return true;
  }

  return (
    w === "checkbox" &&
    ((sub.options?.length ?? 0) > 0 ||
      Boolean(sub.loadOptions) ||
      (isDataRecord(sub.widgetProps) &&
        ("options" in sub.widgetProps || "loadOptions" in sub.widgetProps)))
  );
}

function ArrayRowActionButton({
  disabled,
  ariaLabel,
  onClick,
  renderIcon,
}: {
  disabled?: boolean;
  ariaLabel: string;
  onClick: () => void;
  renderIcon: (iconProps: AnimatedIconProps) => React.ReactNode;
}): React.JSX.Element {
  const iconAnim = useAnimatedIcon({ initial: false, hover: true, enabled: !disabled });

  return (
    <Button
      type="button"
      size="icon-xs"
      variant="ghost"
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      {...iconAnim.triggerProps}
    >
      {renderIcon(iconAnim.iconProps)}
    </Button>
  );
}

function ArrayWidget({
  id,
  labelId,
  name,
  value,
  onChange,
  onBlur,
  disabled,
  readOnly,
  size,
  ui,
  widgetProps,
  widgets,
  nestedErrors,
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: Field `widgetProps` conforms to `BuiltInWidgetPropsMap["array"]` for `ArrayWidget`.
  const extraProps = widgetProps as BuiltInWidgetPropsMap["array"] | undefined;

  const {
    columns = 2,
    emptyText = "No items added yet",
    itemTitle,
    sortable = true,
    addButtonProps,
    className,
  } = extraProps ?? {};

  const rows = React.useMemo(
    () => (Array.isArray(value) ? value.filter(isSchemaRow) : []),
    [value],
  );

  const itemFields = ui.itemFields ?? [];
  const minItems = ui.minItems ?? 0;
  const maxItems = ui.maxItems;
  const canAdd = !disabled && !readOnly && (maxItems === undefined || rows.length < maxItems);
  const addIcon = useAnimatedIcon({ initial: false, hover: true, enabled: canAdd });

  const handleAdd = () => {
    if (!canAdd) {
      return;
    }

    const next = [...rows, buildEmptyArrayItem(itemFields)];
    onChange(next);
    onBlur();
  };

  const handleRemove = (rowIndex: number) => {
    if (disabled || readOnly || rows.length <= minItems) {
      return;
    }

    const next = rows.filter((_, idx) => idx !== rowIndex);
    onChange(next);
    onBlur();
  };

  const handleMove = (rowIndex: number, delta: -1 | 1) => {
    if (disabled || readOnly) {
      return;
    }

    const target = rowIndex + delta;

    if (target < 0 || target >= rows.length) {
      return;
    }

    const next = [...rows];
    const [moved] = next.splice(rowIndex, 1);

    if (moved) {
      next.splice(target, 0, moved);
      onChange(next);
      onBlur();
    }
  };

  const handleSubFieldChange = (
    rowIndex: number,
    subName: string,
    subValue: SchemaFormFieldValue,
  ) => {
    const cellVal = toRowCellValue(subValue);
    const next = rows.map((row, idx) => (idx === rowIndex ? { ...row, [subName]: cellVal } : row));

    onChange(next);
  };

  return (
    <div id={id} role="group" aria-labelledby={labelId} className={cn("space-y-2.5", className)}>
      {rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 px-3 py-4 text-center text-xs text-muted-foreground">
          {emptyText}
        </div>
      ) : (
        <div className="space-y-2.5">
          {rows.map((row, rowIndex) => (
            <div
              key={`${name}-row-${rowIndex}`}
              className="rounded-xl border border-border bg-card p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2 border-b border-border/60 pb-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {itemTitle ? itemTitle(rowIndex) : `Item #${rowIndex + 1}`}
                </span>
                <div className="flex items-center gap-1">
                  {sortable && (
                    <>
                      <ArrayRowActionButton
                        disabled={disabled || readOnly || rowIndex === 0}
                        ariaLabel={`Move item ${rowIndex + 1} up`}
                        onClick={() => handleMove(rowIndex, -1)}
                        renderIcon={(iconProps) => (
                          <ArrowUpIcon {...iconProps} size={14} className="size-3.5" />
                        )}
                      />
                      <ArrayRowActionButton
                        disabled={disabled || readOnly || rowIndex === rows.length - 1}
                        ariaLabel={`Move item ${rowIndex + 1} down`}
                        onClick={() => handleMove(rowIndex, 1)}
                        renderIcon={(iconProps) => (
                          <ArrowDownIcon {...iconProps} size={14} className="size-3.5" />
                        )}
                      />
                    </>
                  )}
                  <ArrayRowActionButton
                    disabled={disabled || readOnly || rows.length <= minItems}
                    ariaLabel={`Remove item ${rowIndex + 1}`}
                    onClick={() => handleRemove(rowIndex)}
                    renderIcon={(iconProps) => (
                      <Trash2Icon {...iconProps} size={14} className="size-3.5 text-destructive" />
                    )}
                  />
                </div>
              </div>

              <div className={cn("grid gap-3", ARRAY_GRID_COLUMNS_CLASS[columns])}>
                {itemFields.map((sub) => {
                  const subId = `${id}-${rowIndex}-${sub.name}`;
                  const subLabelId = `${subId}-label`;
                  const errKey = `${name}.${rowIndex}.${sub.name}`;
                  const subErr = nestedErrors?.[errKey];
                  const subWidgetName = sub.widget ?? "input";

                  const widgetMap: WidgetRegistry = widgets ?? defaultWidgets;
                  const SubWidget = widgetMap[subWidgetName] ?? InputWidget;

                  const subIsGroup =
                    SubWidget.labelMode === "group" ||
                    (SubWidget.labelMode !== "control" && isGroupSubWidget(sub));

                  const subSpanClass =
                    columns >= 3 && sub.span && sub.span >= 3
                      ? "md:col-span-2 lg:col-span-3"
                      : columns >= 2 && sub.span && sub.span >= 2
                        ? "md:col-span-2"
                        : "";

                  return (
                    <Field
                      key={sub.name}
                      data-invalid={Boolean(subErr) || undefined}
                      className={cn("gap-1", subSpanClass)}
                    >
                      {subIsGroup ? (
                        <FieldTitle id={subLabelId} className="text-xs">
                          {sub.label}
                        </FieldTitle>
                      ) : (
                        <FieldLabel id={subLabelId} htmlFor={subId} className="text-xs">
                          {sub.label}
                        </FieldLabel>
                      )}
                      <SubWidget
                        id={subId}
                        labelId={subLabelId}
                        name={sub.name}
                        value={row[sub.name]}
                        onChange={(nextVal) => handleSubFieldChange(rowIndex, sub.name, nextVal)}
                        onBlur={onBlur}
                        disabled={disabled}
                        readOnly={readOnly}
                        invalid={Boolean(subErr)}
                        describedBy={subErr ? `${subId}-err` : undefined}
                        size={size}
                        ui={sub}
                        widgetProps={sub.widgetProps}
                        widgets={widgetMap}
                        allValues={row}
                      />
                      {subErr && <FieldError id={`${subId}-err`} errors={[{ message: subErr }]} />}
                    </Field>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Button
        variant="outline"
        size="sm"
        {...addButtonProps}
        type="button"
        disabled={!canAdd}
        onClick={handleAdd}
        {...addIcon.triggerProps}
      >
        <PlusIcon {...addIcon.iconProps} size={14} className="size-3.5" />
        {ui.addText ?? "Add item"}
      </Button>
    </div>
  );
}

export const defaultWidgets: Record<BuiltInWidgetType, WidgetComponent> = {
  input: InputWidget,
  textarea: TextareaWidget,
  password: PasswordWidget,
  number: NumberWidget,
  select: SelectWidget,
  combobox: ComboboxWidget,
  radio: RadioWidget,
  checkbox: CheckboxWidget,
  switch: SwitchWidget,
  date: DateWidget,
  datetime: DateTimeWidget,
  dateRange: DateRangeWidget,
  slider: SliderWidget,
  file: FileWidget,
  image: ImageWidget,
  treeSelect: TreeSelectWidget,
  array: ArrayWidget,
};
