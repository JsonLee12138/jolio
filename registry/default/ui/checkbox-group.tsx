"use client";

import * as React from "react";
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { Checkbox, type CheckboxProps } from "@/components/ui/checkbox";
import {
  decodeOptionKey,
  encodeOptionKey,
  isNormalizedOptionGroup,
  useOptionsSource,
  type AsyncOptionsLoader,
  type NormalizedOption,
  type OptionFieldNames,
  type OptionFilterFn,
  type OptionItem,
  type OptionPrimitive,
  type OptionsInput,
} from "@/lib/options";
import { cn } from "@/lib/utils";

export interface CheckboxGroupCompoundProps extends Omit<CheckboxGroupPrimitive.Props, "children"> {
  children?: React.ReactNode;
  orientation?: "horizontal" | "vertical";
  options?: never;
  loadOptions?: never;
}

export interface CheckboxGroupShorthandProps<
  TValue extends OptionPrimitive = OptionPrimitive,
  TRaw = OptionItem<TValue>,
> extends Omit<
  CheckboxGroupPrimitive.Props,
  "value" | "defaultValue" | "onValueChange" | "children"
> {
  children?: never;
  options?: OptionsInput<TValue, TRaw>;
  loadOptions?: AsyncOptionsLoader<TValue, TRaw>;
  loading?: boolean;
  loadingText?: React.ReactNode;
  emptyText?: React.ReactNode;
  fieldNames?: OptionFieldNames;
  filterOption?: boolean | OptionFilterFn<TValue, TRaw>;
  orientation?: "horizontal" | "vertical";
  showCheckAll?: boolean;
  checkAllLabel?: React.ReactNode;
  renderOption?: (
    option: NormalizedOption<TValue, TRaw>,
    state: { checked: boolean; disabled: boolean },
  ) => React.ReactNode;
  itemClassName?: string;
  value?: ReadonlyArray<TValue>;
  defaultValue?: ReadonlyArray<TValue>;
  onValueChange?: (
    value: TValue[],
    eventDetails: CheckboxGroupPrimitive.ChangeEventDetails,
  ) => void;
}

export type CheckboxGroupProps<
  TValue extends OptionPrimitive = OptionPrimitive,
  TRaw = OptionItem<TValue>,
> = CheckboxGroupCompoundProps | CheckboxGroupShorthandProps<TValue, TRaw>;

interface CheckboxGroupImplProps<
  TValue extends OptionPrimitive = OptionPrimitive,
  TRaw = OptionItem<TValue>,
> extends Omit<
  CheckboxGroupPrimitive.Props,
  "value" | "defaultValue" | "onValueChange" | "children"
> {
  /** Data-driven option list (`string[]`, `{ label, value }[]`, groups, or a Zod enum/literal-union schema). */
  options?: OptionsInput<TValue, TRaw>;
  /** Async option loader invoked automatically when no static `options` are provided. */
  loadOptions?: AsyncOptionsLoader<TValue, TRaw>;
  /** Controlled loading state when using external async options. */
  loading?: boolean;
  /** Content shown while async options are loading. */
  loadingText?: React.ReactNode;
  /** Content shown when `options` resolves to an empty list. */
  emptyText?: React.ReactNode;
  /** Maps custom object keys when passing non-standard option records. */
  fieldNames?: OptionFieldNames;
  /** Static filter toggle or custom filter predicate applied to options. */
  filterOption?: boolean | OptionFilterFn<TValue, TRaw>;
  /** Layout direction for checkbox options. */
  orientation?: "horizontal" | "vertical";
  /** Renders a master select-all checkbox synchronized with enabled options. */
  showCheckAll?: boolean;
  /** Label rendered beside the master select-all checkbox. */
  checkAllLabel?: React.ReactNode;
  /** Custom renderer for each shorthand checkbox option label. */
  renderOption?: (
    option: NormalizedOption<TValue, TRaw>,
    state: { checked: boolean; disabled: boolean },
  ) => React.ReactNode;
  /** Additional class name applied to each generated checkbox option wrapper. */
  itemClassName?: string;
  /** Controlled array of selected option values. */
  value?: ReadonlyArray<TValue> | string[];
  /** Uncontrolled initial array of selected option values. */
  defaultValue?: ReadonlyArray<TValue> | string[];
  /** Callback fired when selected values change. */
  onValueChange?:
    | ((value: TValue[], eventDetails: CheckboxGroupPrimitive.ChangeEventDetails) => void)
    | ((value: string[], eventDetails: CheckboxGroupPrimitive.ChangeEventDetails) => void);
  /** Full list of possible values for parent/indeterminate checkboxes in compound mode. */
  allValues?: string[];
  /** Disables interaction across all checkboxes in the group. */
  disabled?: boolean;
  /** Compound `<Checkbox>` children when not using data-driven `options`. */
  children?: React.ReactNode;
}

function isShorthandProps<
  TValue extends OptionPrimitive = OptionPrimitive,
  TRaw = OptionItem<TValue>,
>(props: CheckboxGroupImplProps<TValue, TRaw>): props is CheckboxGroupShorthandProps<TValue, TRaw> {
  return (
    props.children === undefined && (props.options !== undefined || props.loadOptions !== undefined)
  );
}

function CheckboxGroupShorthand<
  TValue extends OptionPrimitive = OptionPrimitive,
  TRaw = OptionItem<TValue>,
>({
  options,
  loadOptions,
  loading,
  loadingText = "Loading...",
  emptyText = "No options",
  fieldNames,
  filterOption,
  orientation = "vertical",
  showCheckAll = false,
  checkAllLabel = "Select all",
  renderOption,
  itemClassName,
  value,
  defaultValue,
  onValueChange,
  disabled,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...restProps
}: CheckboxGroupShorthandProps<TValue, TRaw>) {
  const {
    entries,
    flatOptions,
    optionByKey,
    optionByValue,
    loading: isLoading,
  } = useOptionsSource<TValue, TRaw>({
    options,
    loadOptions,
    loading,
    fieldNames,
    filterOption,
  });

  const isControlled = value !== undefined;

  const [uncontrolledKeys, setUncontrolledKeys] = React.useState<string[]>(() => {
    if (!defaultValue) {
      return [];
    }

    return defaultValue
      .map((item) => encodeOptionKey(item, optionByValue))
      .filter((k): k is string => k !== null);
  });

  const activeKeys = React.useMemo(() => {
    if (!isControlled) {
      return uncontrolledKeys;
    }

    return value
      .map((item) => encodeOptionKey(item, optionByValue))
      .filter((k): k is string => k !== null);
  }, [isControlled, value, uncontrolledKeys, optionByValue]);

  const activeKeySet = React.useMemo(() => new Set(activeKeys), [activeKeys]);

  const handleKeysChange = (
    nextKeys: string[],
    eventDetails: CheckboxGroupPrimitive.ChangeEventDetails,
  ) => {
    if (!isControlled) {
      setUncontrolledKeys(nextKeys);
    }

    onValueChange?.(
      nextKeys.map((k) => decodeOptionKey(k, optionByKey)),
      eventDetails,
    );
  };

  const enabledKeys = flatOptions.filter((opt) => !opt.disabled).map((opt) => opt.key);
  const checkedEnabledCount = enabledKeys.filter((key) => activeKeySet.has(key)).length;
  const isAllChecked = enabledKeys.length > 0 && checkedEnabledCount === enabledKeys.length;
  const isIndeterminate = checkedEnabledCount > 0 && checkedEnabledCount < enabledKeys.length;

  const handleToggleAll = (
    nextChecked: boolean,
    eventDetails: Parameters<NonNullable<CheckboxProps["onCheckedChange"]>>[1],
  ) => {
    const enabledSet = new Set(enabledKeys);
    const preserved = activeKeys.filter((key) => !enabledSet.has(key));
    const nextKeys = nextChecked ? Array.from(new Set([...preserved, ...enabledKeys])) : preserved;

    if (!isControlled) {
      setUncontrolledKeys(nextKeys);
    }

    onValueChange?.(
      nextKeys.map((k) => decodeOptionKey(k, optionByKey)),
      eventDetails,
    );
  };

  const renderCheckboxOption = (opt: NormalizedOption<TValue, TRaw>) => {
    const itemDisabled = Boolean(disabled || opt.disabled);
    const checked = activeKeySet.has(opt.key);

    return (
      <Checkbox
        key={opt.key}
        value={opt.key}
        disabled={itemDisabled}
        wrapperClassName={itemClassName}
        label={renderOption ? renderOption(opt, { checked, disabled: itemDisabled }) : opt.label}
      />
    );
  };

  const groupLayoutClass =
    orientation === "horizontal" ? "flex flex-wrap items-center gap-3" : "grid gap-2";

  const groupElement = (
    <CheckboxGroupPrimitive
      data-slot="checkbox-group"
      data-orientation={orientation}
      disabled={disabled}
      value={activeKeys}
      onValueChange={handleKeysChange}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={cn(groupLayoutClass, !showCheckAll && className)}
      {...restProps}
    >
      {isLoading && flatOptions.length === 0 ? (
        <div className="text-sm text-muted-foreground">{loadingText}</div>
      ) : flatOptions.length === 0 ? (
        <div className="text-sm text-muted-foreground">{emptyText}</div>
      ) : (
        entries.map((entry) => {
          if (isNormalizedOptionGroup(entry)) {
            return (
              <div key={entry.key} className="space-y-1.5">
                <div className="text-xs font-medium text-muted-foreground">{entry.label}</div>
                <div className={groupLayoutClass}>{entry.options.map(renderCheckboxOption)}</div>
              </div>
            );
          }

          return renderCheckboxOption(entry);
        })
      )}
    </CheckboxGroupPrimitive>
  );

  if (!showCheckAll) {
    return groupElement;
  }

  return (
    <div data-slot="checkbox-group-wrapper" className={cn("flex flex-col gap-2.5", className)}>
      <Checkbox
        checked={isAllChecked}
        indeterminate={isIndeterminate}
        disabled={disabled || enabledKeys.length === 0}
        label={checkAllLabel}
        onCheckedChange={handleToggleAll}
      />
      {groupElement}
    </div>
  );
}

function CheckboxGroup<TValue extends OptionPrimitive = OptionPrimitive, TRaw = OptionItem<TValue>>(
  props: CheckboxGroupShorthandProps<TValue, TRaw>,
): React.JSX.Element;
function CheckboxGroup(props: CheckboxGroupCompoundProps): React.JSX.Element;
function CheckboxGroup<TValue extends OptionPrimitive = OptionPrimitive, TRaw = OptionItem<TValue>>(
  props: CheckboxGroupImplProps<TValue, TRaw>,
): React.JSX.Element {
  if (isShorthandProps(props)) {
    return <CheckboxGroupShorthand {...props} />;
  }

  // SAFETY: Function overloads ensure `props` conforms to `CheckboxGroupCompoundProps` when shorthand is inactive.
  const {
    orientation = "vertical",
    className,
    children,
    ...restProps
  } = props as CheckboxGroupCompoundProps;

  return (
    <CheckboxGroupPrimitive
      data-slot="checkbox-group"
      data-orientation={orientation}
      className={cn(
        orientation === "horizontal" ? "flex flex-wrap items-center gap-3" : "grid gap-2",
        className,
      )}
      {...restProps}
    >
      {children}
    </CheckboxGroupPrimitive>
  );
}

export { CheckboxGroup };
