"use client";

import * as React from "react";
import { Radio as RadioPrimitive } from "@animate-ui/react/primitives/base-ui/radio";
import { RadioGroup as RadioGroupPrimitive } from "@animate-ui/react/primitives/base-ui/radio-group";
import { motion, useReducedMotion } from "motion/react";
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

export interface RadioGroupCompoundProps extends Omit<
  RadioGroupPrimitive.Props<string>,
  "children"
> {
  children?: React.ReactNode;
  orientation?: "horizontal" | "vertical";
  options?: never;
  loadOptions?: never;
}

export interface RadioGroupShorthandProps<
  TValue extends OptionPrimitive = OptionPrimitive,
  TRaw = OptionItem<TValue>,
> extends Omit<
  RadioGroupPrimitive.Props<string>,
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
  optionType?: "default" | "button";
  size?: "sm" | "default";
  renderOption?: (
    option: NormalizedOption<TValue, TRaw>,
    state: { checked: boolean; disabled: boolean },
  ) => React.ReactNode;
  itemClassName?: string;
  value?: TValue;
  defaultValue?: TValue;
  onValueChange?: (value: TValue, eventDetails: RadioGroupPrimitive.ChangeEventDetails) => void;
}

export type RadioGroupProps<
  TValue extends OptionPrimitive = OptionPrimitive,
  TRaw = OptionItem<TValue>,
> = RadioGroupCompoundProps | RadioGroupShorthandProps<TValue, TRaw>;

interface RadioGroupImplProps<
  TValue extends OptionPrimitive = OptionPrimitive,
  TRaw = OptionItem<TValue>,
> extends Omit<
  RadioGroupPrimitive.Props<string>,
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
  /** Layout direction for radio options (defaults to `"horizontal"` for button mode and `"vertical"` otherwise). */
  orientation?: "horizontal" | "vertical";
  /** Visual presentation of shorthand radio options. */
  optionType?: "default" | "button";
  /** Size variant for `"button"` mode radio options. */
  size?: "sm" | "default";
  /** Custom renderer for each shorthand option item. */
  renderOption?: (
    option: NormalizedOption<TValue, TRaw>,
    state: { checked: boolean; disabled: boolean },
  ) => React.ReactNode;
  /** Additional class name applied to each generated radio option item. */
  itemClassName?: string;
  /** Controlled selected value. */
  value?: TValue | string;
  /** Uncontrolled initial selected value. */
  defaultValue?: TValue | string;
  /** Callback fired when the selected option changes. */
  onValueChange?:
    | ((value: TValue, eventDetails: RadioGroupPrimitive.ChangeEventDetails) => void)
    | ((value: string, eventDetails: RadioGroupPrimitive.ChangeEventDetails) => void);
  /** Disables interaction across all radio items in the group. */
  disabled?: boolean;
  /** Marks the radio group as read-only. */
  readOnly?: boolean;
  /** Marks the radio group as required in form validation. */
  required?: boolean;
  /** Form field name submitted with the selected value. */
  name?: string;
  /** Compound `<RadioGroupItem>` children when not using data-driven `options`. */
  children?: React.ReactNode;
}

function isShorthandProps<
  TValue extends OptionPrimitive = OptionPrimitive,
  TRaw = OptionItem<TValue>,
>(props: RadioGroupImplProps<TValue, TRaw>): props is RadioGroupShorthandProps<TValue, TRaw> {
  return (
    props.children === undefined && (props.options !== undefined || props.loadOptions !== undefined)
  );
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-input outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex size-4 items-center justify-center"
      >
        <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-foreground" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

function RadioGroupShorthand<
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
  orientation,
  optionType = "default",
  size = "default",
  renderOption,
  itemClassName,
  value,
  defaultValue,
  onValueChange,
  disabled,
  id,
  className,
  ...restProps
}: RadioGroupShorthandProps<TValue, TRaw>) {
  const generatedId = React.useId();
  const baseId = id ?? generatedId;
  const indicatorLayoutId = `${baseId}-button-indicator`;
  const prefersReducedMotion = useReducedMotion();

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

  const [uncontrolledKey, setUncontrolledKey] = React.useState<string>(() => {
    return encodeOptionKey(defaultValue, optionByValue) ?? "";
  });

  const activeKey = isControlled ? (encodeOptionKey(value, optionByValue) ?? "") : uncontrolledKey;

  const handleKeyChange = (
    nextVal: string,
    eventDetails: RadioGroupPrimitive.ChangeEventDetails,
  ) => {
    if (!isControlled) {
      setUncontrolledKey(nextVal);
    }

    onValueChange?.(decodeOptionKey(nextVal, optionByKey), eventDetails);
  };

  const resolvedOrientation = orientation ?? (optionType === "button" ? "horizontal" : "vertical");

  const listLayoutClass =
    optionType === "button"
      ? cn(
          "isolate inline-flex flex-wrap items-center gap-1 rounded-lg border border-input bg-muted/50 p-0.5",
          resolvedOrientation === "vertical" && "flex-col items-stretch",
        )
      : resolvedOrientation === "horizontal"
        ? "flex flex-wrap items-center gap-3"
        : "grid w-full gap-2";

  const renderRadioOption = (opt: NormalizedOption<TValue, TRaw>) => {
    const itemDisabled = Boolean(disabled || opt.disabled);
    const checked = opt.key === activeKey;

    const content = renderOption
      ? renderOption(opt, { checked, disabled: itemDisabled })
      : opt.label;

    if (optionType === "button") {
      return (
        <RadioPrimitive.Root
          key={opt.key}
          data-slot="radio-group-button"
          value={opt.key}
          disabled={itemDisabled}
          className={cn(
            "relative inline-flex cursor-pointer items-center justify-center rounded-md font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 data-checked:text-foreground",
            size === "sm" ? "h-6 px-2.5 text-xs" : "h-7 px-3 text-sm",
            itemClassName,
          )}
        >
          {checked && (
            <motion.span
              data-slot="radio-group-button-indicator"
              layoutId={indicatorLayoutId}
              aria-hidden="true"
              transition={
                prefersReducedMotion
                  ? { duration: 0.01 }
                  : { type: "spring", stiffness: 450, damping: 35, mass: 0.8 }
              }
              className="pointer-events-none absolute inset-0 rounded-md bg-background shadow-xs dark:bg-input/30"
            />
          )}
          <span className="relative z-10 inline-flex items-center justify-center">{content}</span>
        </RadioPrimitive.Root>
      );
    }

    const itemId = `${baseId}-${opt.key}`;

    return (
      <div
        key={opt.key}
        data-slot="radio-group-option"
        className={cn("inline-flex items-center gap-2", itemClassName)}
      >
        <RadioGroupItem id={itemId} value={opt.key} disabled={itemDisabled} />
        <label
          htmlFor={itemId}
          className="cursor-pointer text-sm leading-none font-normal select-none peer-aria-disabled:cursor-not-allowed peer-aria-disabled:opacity-50 peer-data-disabled:cursor-not-allowed peer-data-disabled:opacity-50"
        >
          {content}
        </label>
      </div>
    );
  };

  return (
    <RadioGroupPrimitive
      id={id}
      data-slot="radio-group"
      data-orientation={resolvedOrientation}
      data-option-type={optionType}
      disabled={disabled}
      value={activeKey}
      onValueChange={handleKeyChange}
      className={cn(listLayoutClass, className)}
      {...restProps}
    >
      {isLoading && flatOptions.length === 0 ? (
        <div className="px-2 py-1 text-sm text-muted-foreground">{loadingText}</div>
      ) : flatOptions.length === 0 ? (
        <div className="px-2 py-1 text-sm text-muted-foreground">{emptyText}</div>
      ) : (
        entries.map((entry) => {
          if (isNormalizedOptionGroup(entry)) {
            return (
              <div key={entry.key} className="space-y-1.5">
                <div className="text-xs font-medium text-muted-foreground">{entry.label}</div>
                <div className={listLayoutClass}>{entry.options.map(renderRadioOption)}</div>
              </div>
            );
          }

          return renderRadioOption(entry);
        })
      )}
    </RadioGroupPrimitive>
  );
}

function RadioGroup<TValue extends OptionPrimitive = OptionPrimitive, TRaw = OptionItem<TValue>>(
  props: RadioGroupShorthandProps<TValue, TRaw>,
): React.JSX.Element;
function RadioGroup(props: RadioGroupCompoundProps): React.JSX.Element;
function RadioGroup<TValue extends OptionPrimitive = OptionPrimitive, TRaw = OptionItem<TValue>>(
  props: RadioGroupImplProps<TValue, TRaw>,
): React.JSX.Element {
  if (isShorthandProps(props)) {
    return <RadioGroupShorthand {...props} />;
  }

  // SAFETY: Function overloads ensure `props` conforms to `RadioGroupCompoundProps` when shorthand is inactive.
  const {
    orientation = "vertical",
    className,
    children,
    ...restProps
  } = props as RadioGroupCompoundProps;

  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      data-orientation={orientation}
      className={cn(
        orientation === "horizontal" ? "flex flex-wrap items-center gap-3" : "grid w-full gap-2",
        className,
      )}
      {...restProps}
    >
      {children}
    </RadioGroupPrimitive>
  );
}

export { RadioGroup, RadioGroupItem };
