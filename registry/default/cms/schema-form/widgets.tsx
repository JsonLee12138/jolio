"use client";

import * as React from "react";
import { ArrowDownIcon, ArrowUpIcon, Trash2Icon } from "@animateicons/react/lucide";
import { XIcon } from "lucide-react";
import { FileUpload, type UploadFileItem } from "@/components/cms/file-upload";
import { TreeSelect } from "@/components/cms/tree-select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { DatePicker, DateRangePicker } from "@/components/ui/date-picker";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import { Field, FieldError, FieldLabel, FieldTitle } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useAnimatedIcon, type AnimatedIconProps } from "@/hooks/use-animated-icon";
import { PlusIcon } from "@/lib/animated-icons";
import { dayjs, type DateLike } from "@/lib/date";
import { cn, isBoolean, isNumber, isString } from "@/lib/utils";
import type {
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

function toOptionValueString(val: SchemaFormFieldValue): string {
  return formatPrimitiveValue(val);
}

function toDateLike(val: SchemaFormFieldValue): DateLike | null {
  if (isString(val) || isNumber(val) || val instanceof Date || dayjs.isDayjs(val)) {
    return val;
  }

  return null;
}

function isSchemaRow(val: SchemaFormFieldValue): val is SchemaFormRow {
  return (
    typeof val === "object" &&
    val !== null &&
    !Array.isArray(val) &&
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
}: WidgetProps<SchemaFormFieldValue>) {
  return (
    <Input
      id={id}
      type="text"
      value={formatPrimitiveValue(value)}
      placeholder={ui.placeholder}
      disabled={disabled}
      readOnly={readOnly}
      clearable={ui.clearable ?? false}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onChange={(event) => onChange(event.target.value)}
      onClear={() => onChange("")}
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
}: WidgetProps<SchemaFormFieldValue>) {
  return (
    <Input
      id={id}
      type="password"
      value={formatPrimitiveValue(value)}
      placeholder={ui.placeholder}
      disabled={disabled}
      readOnly={readOnly}
      clearable={ui.clearable ?? false}
      passwordToggle
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      onChange={(event) => onChange(event.target.value)}
      onClear={() => onChange("")}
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
}: WidgetProps<SchemaFormFieldValue>) {
  return (
    <Textarea
      id={id}
      rows={ui.rows ?? 3}
      value={formatPrimitiveValue(value)}
      placeholder={ui.placeholder}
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
}: WidgetProps<SchemaFormFieldValue>) {
  return (
    <Input
      id={id}
      type="number"
      min={ui.min}
      max={ui.max}
      step={ui.step}
      value={formatPrimitiveValue(value)}
      placeholder={ui.placeholder}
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
  invalid,
  describedBy,
  ui,
  size,
  allValues,
  dependencyKeys,
}: WidgetProps<SchemaFormFieldValue>) {
  const [isHovered, setIsHovered] = React.useState(false);

  const { options, loading } = useFieldOptions(
    ui.options,
    ui.loadOptions,
    allValues,
    dependencyKeys,
  );

  const strVal = toOptionValueString(value);
  const activeValue = strVal.length > 0 ? strVal : null;
  const clearable = ui.clearable ?? false;
  const showClear = clearable && activeValue !== null && !disabled;
  const fieldLabel = ui.label ?? name;

  const items = React.useMemo(
    () =>
      options.map((opt) => ({
        value: toOptionValueString(opt.value),
        label: opt.label,
      })),
    [options],
  );

  return (
    <div
      data-slot="schema-form-select"
      data-hovered={showClear && isHovered ? "true" : undefined}
      onPointerEnter={
        showClear
          ? (event) => {
              if (event.pointerType !== "touch") {
                setIsHovered(true);
              }
            }
          : undefined
      }
      onPointerLeave={
        showClear
          ? () => {
              setIsHovered(false);
            }
          : undefined
      }
      className="group/clearable relative flex w-full items-center"
    >
      <Select
        items={items}
        disabled={disabled}
        value={activeValue}
        onValueChange={(nextVal) => {
          const matched = options.find((opt) => toOptionValueString(opt.value) === nextVal);
          onChange(matched ? matched.value : nextVal ? nextVal : undefined);
          onBlur();
        }}
      >
        <SelectTrigger
          id={id}
          size={size === "sm" ? "sm" : "default"}
          aria-labelledby={labelId}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(
            "w-full",
            showClear &&
              "[&>[data-slot=select-trigger-icon]]:transition-opacity [&>[data-slot=select-trigger-icon]]:duration-150 group-hover/clearable:[&>[data-slot=select-trigger-icon]]:opacity-0 group-focus-within/clearable:[&>[data-slot=select-trigger-icon]]:opacity-0 group-data-[hovered=true]/clearable:[&>[data-slot=select-trigger-icon]]:opacity-0 [@media(hover:none)]:[&>[data-slot=select-trigger-icon]]:opacity-0",
          )}
        >
          <SelectValue
            placeholder={
              loading && options.length === 0
                ? "Loading..."
                : (ui.placeholder ?? `Select ${fieldLabel}`)
            }
          />
        </SelectTrigger>
        <SelectContent>
          {loading && options.length === 0 ? (
            <div className="px-2 py-1.5 text-sm text-muted-foreground">Loading...</div>
          ) : options.length === 0 ? (
            <div className="px-2 py-1.5 text-sm text-muted-foreground">No options</div>
          ) : (
            options.map((opt) => (
              <SelectItem
                key={toOptionValueString(opt.value)}
                value={toOptionValueString(opt.value)}
                disabled={opt.disabled}
              >
                {opt.label}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      {showClear && (
        <Button
          type="button"
          variant="plain"
          size="icon-xs"
          data-slot="schema-form-select-clear"
          aria-label={`Clear ${fieldLabel}`}
          onClick={() => {
            setIsHovered(false);
            onChange(undefined);
          }}
          className="pointer-events-none absolute inset-y-0 right-2 z-10 my-auto size-5 rounded-sm opacity-0 focus-visible:ring-1 group-hover/clearable:pointer-events-auto group-hover/clearable:opacity-100 group-focus-within/clearable:pointer-events-auto group-focus-within/clearable:opacity-100 group-data-[hovered=true]/clearable:pointer-events-auto group-data-[hovered=true]/clearable:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100 [&_svg:not([class*='size-'])]:size-3.5"
        >
          <XIcon aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

interface ComboboxOptionItem {
  value: string;
  label: string;
  rawValue: string | number | boolean;
  disabled?: boolean;
}

function ComboboxWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
  describedBy,
  ui,
  allValues,
  dependencyKeys,
}: WidgetProps<SchemaFormFieldValue>) {
  const anchor = useComboboxAnchor();

  const { options, loading } = useFieldOptions(
    ui.options,
    ui.loadOptions,
    allValues,
    dependencyKeys,
  );

  const normalizedOptions = React.useMemo<ComboboxOptionItem[]>(
    () =>
      options.map((opt) => ({
        value: toOptionValueString(opt.value),
        label: opt.label,
        rawValue: opt.value,
        disabled: opt.disabled,
      })),
    [options],
  );

  const optionByString = React.useMemo(() => {
    const map = new Map<string, ComboboxOptionItem>();

    for (const item of normalizedOptions) {
      map.set(item.value, item);
    }

    return map;
  }, [normalizedOptions]);

  if (ui.multiple) {
    const selectedKeys = Array.isArray(value) ? value.map(toOptionValueString) : [];

    const selectedItems = selectedKeys.map(
      (key) => optionByString.get(key) ?? { value: key, label: key, rawValue: key },
    );

    return (
      <Combobox
        items={normalizedOptions}
        multiple
        disabled={disabled}
        value={selectedItems}
        isItemEqualToValue={(a, b) => a.value === b.value}
        itemToStringLabel={(item) => item.label}
        itemToStringValue={(item) => item.value}
        onValueChange={(nextItems) => {
          onChange(nextItems.map((item) => item.rawValue));
        }}
      >
        <ComboboxChips ref={anchor} className="w-full" aria-invalid={invalid || undefined}>
          <ComboboxValue>
            {(items: ComboboxOptionItem[]) => (
              <>
                {items.map((item) => (
                  <ComboboxChip key={item.value}>{item.label}</ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id={id}
                  aria-describedby={describedBy}
                  placeholder={items.length === 0 ? (ui.placeholder ?? `Select ${ui.label}`) : ""}
                  onBlur={onBlur}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>{loading ? "Loading..." : "No matching options"}</ComboboxEmpty>
          <ComboboxList aria-label={`${ui.label} options`}>
            {(item: ComboboxOptionItem) => (
              <ComboboxItem key={item.value} value={item} disabled={item.disabled}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );
  }

  const scalar = toOptionValueString(value);

  const selectedItem = scalar
    ? (optionByString.get(scalar) ?? { value: scalar, label: scalar, rawValue: scalar })
    : null;

  return (
    <Combobox
      items={normalizedOptions}
      disabled={disabled}
      value={selectedItem}
      isItemEqualToValue={(a, b) => a.value === b.value}
      itemToStringLabel={(item) => item.label}
      itemToStringValue={(item) => item.value}
      onValueChange={(next) => {
        onChange(next ? next.rawValue : undefined);
      }}
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder={ui.placeholder ?? `Select ${ui.label}`}
        clearable={ui.clearable ?? true}
        onClear={() => onChange(undefined)}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onBlur={onBlur}
      />
      <ComboboxContent>
        <ComboboxEmpty>{loading ? "Loading..." : "No matching options"}</ComboboxEmpty>
        <ComboboxList aria-label={`${ui.label} options`}>
          {(item: ComboboxOptionItem) => (
            <ComboboxItem key={item.value} value={item} disabled={item.disabled}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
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
}: WidgetProps<SchemaFormFieldValue>) {
  const options = ui.options ?? [];
  const activeValue = formatPrimitiveValue(value);

  return (
    <RadioGroup
      id={id}
      aria-labelledby={labelId}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      disabled={disabled}
      value={activeValue}
      onValueChange={(nextVal) => {
        const matched = options.find((opt) => toOptionValueString(opt.value) === nextVal);
        onChange(matched ? matched.value : nextVal);
        onBlur();
      }}
      className="flex flex-wrap gap-3 pt-1"
    >
      {options.map((opt) => {
        const optVal = toOptionValueString(opt.value);
        const itemId = `${id}-${optVal}`;

        return (
          <Label
            key={optVal}
            htmlFor={itemId}
            className="flex cursor-pointer items-center gap-2 font-normal"
          >
            <RadioGroupItem id={itemId} value={optVal} disabled={disabled || opt.disabled} />
            <span>{opt.label}</span>
          </Label>
        );
      })}
    </RadioGroup>
  );
}

function CheckboxWidget({
  id,
  labelId,
  value,
  onChange,
  onBlur,
  disabled,
  describedBy,
  ui,
}: WidgetProps<SchemaFormFieldValue>) {
  const options = ui.options ?? [];

  if (options.length === 0) {
    return (
      <div className="flex items-center gap-2 pt-1">
        <Checkbox
          id={id}
          checked={Boolean(value)}
          disabled={disabled}
          aria-describedby={describedBy}
          onCheckedChange={(checked) => {
            onChange(Boolean(checked));
            onBlur();
          }}
        />
        {ui.placeholder && (
          <Label htmlFor={id} className="cursor-pointer font-normal text-muted-foreground">
            {ui.placeholder}
          </Label>
        )}
      </div>
    );
  }

  const selectedValues = Array.isArray(value) ? value.map(toOptionValueString) : [];

  return (
    <div
      id={id}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      className="flex flex-wrap gap-3 pt-1"
    >
      {options.map((opt) => {
        const optStr = toOptionValueString(opt.value);
        const isChecked = selectedValues.includes(optStr);
        const itemId = `${id}-${optStr}`;

        return (
          <Label
            key={optStr}
            htmlFor={itemId}
            className="flex cursor-pointer items-center gap-2 font-normal"
          >
            <Checkbox
              id={itemId}
              checked={isChecked}
              disabled={disabled || opt.disabled}
              onCheckedChange={(nextChecked) => {
                const currentArr = Array.isArray(value) ? [...value] : [];

                if (nextChecked) {
                  if (!selectedValues.includes(optStr)) {
                    onChange([...currentArr, opt.value]);
                  }
                } else {
                  onChange(currentArr.filter((v) => toOptionValueString(v) !== optStr));
                }

                onBlur();
              }}
            />
            <span>{opt.label}</span>
          </Label>
        );
      })}
    </div>
  );
}

function SwitchWidget({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  describedBy,
  ui,
}: WidgetProps<SchemaFormFieldValue>) {
  return (
    <div className="flex min-h-8 items-center gap-2.5">
      <Switch
        id={id}
        checked={Boolean(value)}
        disabled={disabled}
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
  describedBy,
  ui,
  size,
}: WidgetProps<SchemaFormFieldValue>) {
  return (
    <DatePicker
      id={id}
      size={size}
      format={ui.dateFormat}
      value={toDateLike(value)}
      valueFormat="string"
      placeholder={ui.placeholder ?? `Select ${ui.label}`}
      clearable={ui.clearable ?? true}
      disabled={disabled}
      readOnly={readOnly}
      aria-describedby={describedBy}
      onChange={(nextVal) => {
        onChange(nextVal ?? undefined);
        onBlur();
      }}
      onClear={() => onChange(undefined)}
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
  describedBy,
  ui,
  size,
}: WidgetProps<SchemaFormFieldValue>) {
  return (
    <DateTimePicker
      id={id}
      size={size}
      format={ui.dateFormat}
      value={toDateLike(value)}
      valueFormat="string"
      placeholder={ui.placeholder ?? `Select ${ui.label}`}
      clearable={ui.clearable ?? true}
      disabled={disabled}
      readOnly={readOnly}
      aria-describedby={describedBy}
      onChange={(nextVal) => {
        onChange(nextVal ?? undefined);
        onBlur();
      }}
      onClear={() => onChange(undefined)}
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
  describedBy,
  ui,
  size,
}: WidgetProps<SchemaFormFieldValue>) {
  const tupleVal: [DateLike | null, DateLike | null] | null = Array.isArray(value)
    ? [toDateLike(value[0]), toDateLike(value[1])]
    : null;

  return (
    <DateRangePicker
      id={id}
      size={size}
      format={ui.dateFormat}
      value={tupleVal}
      valueFormat="string"
      clearable={ui.clearable ?? true}
      disabled={disabled}
      readOnly={readOnly}
      aria-describedby={describedBy}
      onChange={(nextVal) => {
        if (!nextVal || (!nextVal[0] && !nextVal[1])) {
          onChange(undefined);
        } else {
          onChange([nextVal[0], nextVal[1]]);
        }

        onBlur();
      }}
      onClear={() => onChange(undefined)}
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
}: WidgetProps<SchemaFormFieldValue>) {
  const min = ui.min ?? 0;
  const max = ui.max ?? 100;
  const step = ui.step ?? 1;
  const numericVal = isNumber(value) && !Number.isNaN(value) ? value : min;

  return (
    <div id={id} className="flex min-h-8 items-center gap-3">
      <Slider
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
      <span className="w-10 shrink-0 text-right text-xs font-medium text-muted-foreground tabular-nums">
        {numericVal}
      </span>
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
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: `FileWidget` receives `UploadFileItem[]` from `FileUpload` state.
  const files = Array.isArray(value) ? (value as UploadFileItem[]) : [];

  return (
    <FileUpload
      id={id}
      variant="list"
      multiple={ui.multiple}
      disabled={disabled}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      {...ui.uploadProps}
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
}: WidgetProps<SchemaFormFieldValue>) {
  // SAFETY: `ImageWidget` receives `UploadFileItem[]` from `FileUpload` state.
  const files = Array.isArray(value) ? (value as UploadFileItem[]) : [];

  return (
    <FileUpload
      id={id}
      variant="image-card"
      accept="image/*"
      multiple={ui.multiple}
      disabled={disabled}
      aria-labelledby={labelId}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      {...ui.uploadProps}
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
}: WidgetProps<SchemaFormFieldValue>) {
  return (
    <TreeSelect
      id={id}
      data={ui.treeData ?? []}
      multiple={ui.multiple}
      checkStrictly={ui.treeCheckStrictly}
      showPath={ui.treeShowPath}
      searchable={ui.searchable ?? true}
      clearable={ui.clearable ?? true}
      placeholder={ui.placeholder ?? `Select ${ui.label}`}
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

  return w === "checkbox" && (sub.options?.length ?? 0) > 0;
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
  widgets,
  nestedErrors,
}: WidgetProps<SchemaFormFieldValue>) {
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
    <div id={id} role="group" aria-labelledby={labelId} className="space-y-2.5">
      {rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-muted/20 px-3 py-4 text-center text-xs text-muted-foreground">
          No items added yet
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
                  Item #{rowIndex + 1}
                </span>
                <div className="flex items-center gap-1">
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

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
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

                  const subSpanClass = sub.span && sub.span >= 2 ? "md:col-span-2" : "";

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
        type="button"
        variant="outline"
        size="sm"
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
