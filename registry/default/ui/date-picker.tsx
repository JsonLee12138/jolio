"use client";

import * as React from "react";
import { CalendarIcon } from "@animateicons/react/lucide";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAnimatedIcon } from "@/hooks/use-animated-icon";
import {
  applyDefaultTime,
  dayjs,
  formatDateValue,
  getDefaultDisplayFormat,
  isPeriodDisabled,
  parseDateValue,
  resolveLocale,
  serializeDateOutput,
  type CalendarCellContext,
  type CalendarView,
  type DateLike,
  type DateShortcut,
  type Dayjs,
  type LocaleInput,
  type PickerSize,
} from "@/lib/date";
import { cn, isFunction, type DataValue } from "@/lib/utils";

export type DatePickerSingleType = "date" | "week" | "month" | "year" | "quarter";

export type DatePickerMultipleType = "dates" | "months" | "years" | "quarters";

export type DatePickerType = DatePickerSingleType | DatePickerMultipleType;

export type DateRangePickerType = "daterange" | "monthrange" | "yearrange" | "quarterrange";

interface PickerBaseProps {
  /** Associates the trigger button with an external `<Label htmlFor={id}>` or `<FieldLabel htmlFor={id}>`. */
  id?: string;
  /** Display format string for the trigger label; defaults to `getDefaultDisplayFormat(type)`. */
  format?: string;
  /** Locale code (e.g. `"en"`, `"zh-cn"`) or `ILocale` object. */
  locale?: LocaleInput;
  /** Predicate returning true when a given day should be disabled. */
  disabledDate?: (date: Dayjs) => boolean;
  /** Initial calendar panel anchor date when no value is selected; defaults to today. */
  defaultPickerValue?: DateLike;
  /** Disables the trigger and prevents interaction. */
  disabled?: boolean;
  /** Marks the picker read-only (`data-readonly="true"`) while keeping the trigger focusable. */
  readOnly?: boolean;
  /** Trigger height variant matching `Button` sizes (`sm`: `h-7`, `default`: `h-8`, `lg`: `h-9`). */
  size?: PickerSize;
  /** Shows a sibling clear button when a value is selected and not disabled/readOnly. */
  clearable?: boolean;
  /** Callback invoked when the selection is cleared. */
  onClear?: () => void;
  /** Controls footer visibility (defaults to `true` when `showConfirm` is enabled). */
  showFooter?: boolean;
  /** Shows explicit Confirm button and holds selection in a draft until confirmed. */
  showConfirm?: boolean;
  /** Closes the popover after completing selection (when `showConfirm` is false). */
  closeOnSelect?: boolean;
  /** Custom cell content renderer forwarded to `Calendar`. */
  renderCell?: (cell: CalendarCellContext) => React.ReactNode;
  /** Custom CSS class callback per cell date forwarded to `Calendar`. */
  cellClassName?: (date: Dayjs) => string | undefined;
  /** Custom leading icon inside the trigger button. */
  prefixIcon?: React.ReactNode;
  /** Custom icon inside the sibling clear button. */
  clearIcon?: React.ReactNode;
  /** Custom previous-month navigation icon forwarded to `Calendar`. */
  prevMonthIcon?: React.ReactNode;
  /** Custom next-month navigation icon forwarded to `Calendar`. */
  nextMonthIcon?: React.ReactNode;
  /** Custom previous-year navigation icon forwarded to `Calendar`. */
  prevYearIcon?: React.ReactNode;
  /** Custom next-year navigation icon forwarded to `Calendar`. */
  nextYearIcon?: React.ReactNode;
  /** Shows leading/trailing adjacent-month days in `date`/`week` calendar views. */
  showOutsideDays?: boolean;
  /** Controlled popover open state. */
  open?: boolean;
  /** Uncontrolled initial popover open state. */
  defaultOpen?: boolean;
  /** Callback invoked when popover open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Additional class names applied to the outer picker wrapper. */
  className?: string;
  /** Alignment of the calendar popover relative to the trigger. */
  align?: React.ComponentProps<typeof PopoverContent>["align"];
  /** Accessible label for the trigger button when no external label is provided. */
  "aria-label"?: string;
  /** Associates descriptive helper text with the trigger button. */
  "aria-describedby"?: string;
  /** Marks the trigger button as invalid for form validation. */
  "aria-invalid"?: React.ComponentProps<typeof Button>["aria-invalid"];
}

export interface DatePickerSingleDayjsProps<TClear = undefined> extends PickerBaseProps {
  type?: DatePickerSingleType;
  valueFormat?: undefined;
  value?: DateLike | null;
  defaultValue?: DateLike | null;
  valueOnClear?: TClear;
  onChange?: (value: Dayjs | TClear) => void;
  placeholder?: string;
  shortcuts?: Array<DateShortcut<DateLike>>;
}

export interface DatePickerSingleFormattedProps<TClear = undefined> extends PickerBaseProps {
  type?: DatePickerSingleType;
  valueFormat: string;
  value?: DateLike | null;
  defaultValue?: DateLike | null;
  valueOnClear?: TClear;
  onChange?: (value: string | TClear) => void;
  placeholder?: string;
  shortcuts?: Array<DateShortcut<DateLike>>;
}

export interface DatePickerMultipleDayjsProps<TClear = never> extends PickerBaseProps {
  type: DatePickerMultipleType;
  valueFormat?: undefined;
  value?: ReadonlyArray<DateLike> | null;
  defaultValue?: ReadonlyArray<DateLike> | null;
  valueOnClear?: TClear;
  onChange?: (value: Dayjs[] | TClear) => void;
  placeholder?: string;
  shortcuts?: Array<DateShortcut<DateLike[]>>;
}

export interface DatePickerMultipleFormattedProps<TClear = never> extends PickerBaseProps {
  type: DatePickerMultipleType;
  valueFormat: string;
  value?: ReadonlyArray<DateLike> | null;
  defaultValue?: ReadonlyArray<DateLike> | null;
  valueOnClear?: TClear;
  onChange?: (value: string[] | TClear) => void;
  placeholder?: string;
  shortcuts?: Array<DateShortcut<DateLike[]>>;
}

export type DatePickerProps =
  | DatePickerSingleDayjsProps<unknown>
  | DatePickerSingleFormattedProps<unknown>
  | DatePickerMultipleDayjsProps<unknown>
  | DatePickerMultipleFormattedProps<unknown>;

export interface DateRangePickerDayjsProps<TClear = undefined> extends PickerBaseProps {
  type?: DateRangePickerType;
  valueFormat?: undefined;
  value?: readonly [DateLike | null, DateLike | null] | null;
  defaultValue?: readonly [DateLike | null, DateLike | null] | null;
  valueOnClear?: TClear;
  onChange?: (value: [Dayjs, Dayjs] | TClear) => void;
  startPlaceholder?: string;
  endPlaceholder?: string;
  rangeSeparator?: React.ReactNode;
  unlinkPanels?: boolean;
  singlePanel?: boolean;
  numberOfMonths?: 1 | 2;
  defaultTime?: [DateLike, DateLike];
  onCalendarChange?: (dates: [Dayjs | null, Dayjs | null]) => void;
  shortcuts?: Array<DateShortcut<[DateLike, DateLike]>>;
}

export interface DateRangePickerFormattedProps<TClear = undefined> extends PickerBaseProps {
  type?: DateRangePickerType;
  valueFormat: string;
  value?: readonly [DateLike | null, DateLike | null] | null;
  defaultValue?: readonly [DateLike | null, DateLike | null] | null;
  valueOnClear?: TClear;
  onChange?: (value: [string, string] | TClear) => void;
  startPlaceholder?: string;
  endPlaceholder?: string;
  rangeSeparator?: React.ReactNode;
  unlinkPanels?: boolean;
  singlePanel?: boolean;
  numberOfMonths?: 1 | 2;
  defaultTime?: [DateLike, DateLike];
  onCalendarChange?: (dates: [Dayjs | null, Dayjs | null]) => void;
  shortcuts?: Array<DateShortcut<[DateLike, DateLike]>>;
}

export type DateRangePickerProps =
  | DateRangePickerDayjsProps<unknown>
  | DateRangePickerFormattedProps<unknown>;

function isReadonlyDateArray(
  val: DateLike | ReadonlyArray<DateLike | null> | null | undefined,
): val is ReadonlyArray<DateLike | null> {
  return Array.isArray(val);
}

function isMultipleType(type: DatePickerType): type is DatePickerMultipleType {
  return type === "dates" || type === "months" || type === "years" || type === "quarters";
}

function getCalendarViewForDatePicker(type: DatePickerType): CalendarView {
  switch (type) {
    case "week":
      return "week";
    case "month":
    case "months":
      return "month";
    case "year":
    case "years":
      return "year";
    case "quarter":
    case "quarters":
      return "quarter";
    case "date":
    case "dates":
    default:
      return "date";
  }
}

function getCalendarViewForRangePicker(type: DateRangePickerType): CalendarView {
  switch (type) {
    case "monthrange":
      return "month";
    case "yearrange":
      return "year";
    case "quarterrange":
      return "quarter";
    case "daterange":
    default:
      return "date";
  }
}

type PickerChangeArg =
  | Dayjs
  | Dayjs[]
  | [Dayjs, Dayjs]
  | string
  | string[]
  | [string, string]
  | DataValue
  | DateLike;

function invokePickerChange(
  handler: ((value: never) => void) | undefined,
  value: PickerChangeArg,
): void {
  if (!handler) {
    return;
  }

  // SAFETY: Caller's union-typed `onChange` matches the active runtime picker variant and clear payload.
  const dispatch = handler as (arg: PickerChangeArg) => void;
  dispatch(value);
}

function parseMultipleDateValues(
  raw: DateLike | ReadonlyArray<DateLike | null> | null | undefined,
  options: { valueFormat?: string; locale: string; type: string },
): Dayjs[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const parsed: Dayjs[] = [];

  for (const item of raw) {
    const d = parseDateValue(item, options);

    if (d) {
      parsed.push(d);
    }
  }

  return parsed;
}

function parseRangeDateValues(
  raw: readonly [DateLike | null, DateLike | null] | null | undefined,
  options: { valueFormat?: string; locale: string; type: string },
): [Dayjs | null, Dayjs | null] {
  if (!Array.isArray(raw) || raw.length < 2) {
    return [null, null];
  }

  const start = parseDateValue(raw[0], options);
  const end = parseDateValue(raw[1], options);

  return [start, end];
}

function resolveDefaultPanelAnchor(
  fallbackDate: Dayjs | null | undefined,
  defaultPickerValue: DateLike | undefined,
  locale: string,
): Dayjs {
  if (fallbackDate && fallbackDate.isValid()) {
    return fallbackDate.locale(locale);
  }

  const parsedDefault = parseDateValue(defaultPickerValue, { locale });

  if (parsedDefault) {
    return parsedDefault;
  }

  return dayjs().locale(locale);
}

/**
 * Date picker supporting single and multiple selection across `date`, `week`, `month`,
 * `year`, and `quarter` granularities with shortcuts, clearable trigger, and strict ARIA markup.
 */
function DatePicker<TClear = undefined>(
  props: DatePickerSingleFormattedProps<TClear>,
): React.JSX.Element;
function DatePicker<TClear = undefined>(
  props: DatePickerSingleDayjsProps<TClear>,
): React.JSX.Element;
function DatePicker<TClear = never>(
  props: DatePickerMultipleFormattedProps<TClear>,
): React.JSX.Element;
function DatePicker<TClear = never>(props: DatePickerMultipleDayjsProps<TClear>): React.JSX.Element;
function DatePicker(props: DatePickerProps): React.JSX.Element;
function DatePicker(props: DatePickerProps): React.JSX.Element {
  const calendarIcon = useAnimatedIcon({
    initial: true,
    hover: true,
    enabled: !(props.disabled || props.readOnly),
  });

  const {
    id,
    type = "date",
    value,
    defaultValue,
    onChange,
    placeholder = "Pick a date",
    format,
    valueFormat,
    locale,
    shortcuts,
    disabledDate,
    defaultPickerValue,
    disabled = false,
    readOnly = false,
    size = "default",
    clearable = true,
    onClear,
    showFooter,
    showConfirm,
    closeOnSelect,
    renderCell,
    cellClassName,
    prefixIcon,
    clearIcon,
    prevMonthIcon,
    nextMonthIcon,
    prevYearIcon,
    nextYearIcon,
    showOutsideDays = true,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    className,
    align = "start",
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  } = props;

  const resolvedLocale = resolveLocale(locale);
  const isMultiple = isMultipleType(type);
  const calendarView = getCalendarViewForDatePicker(type);
  const displayFormat = format ?? getDefaultDisplayFormat(type);
  const effectiveShowConfirm = showConfirm ?? isMultiple;
  const effectiveShowFooter = showFooter ?? effectiveShowConfirm;
  const effectiveCloseOnSelect = closeOnSelect ?? !effectiveShowConfirm;
  const hasExplicitValueOnClear = "valueOnClear" in props && props.valueOnClear !== undefined;

  const isControlled =
    Object.prototype.hasOwnProperty.call(props, "value") &&
    (value !== undefined || defaultValue === undefined);

  const [uncontrolledSingle, setUncontrolledSingle] = React.useState<Dayjs | null>(() =>
    !isMultiple && !isReadonlyDateArray(defaultValue)
      ? parseDateValue(defaultValue, {
          valueFormat,
          locale: resolvedLocale,
          type,
        })
      : null,
  );

  const [uncontrolledMultiple, setUncontrolledMultiple] = React.useState<Dayjs[]>(() =>
    isMultiple
      ? parseMultipleDateValues(defaultValue, { valueFormat, locale: resolvedLocale, type })
      : [],
  );

  const committedSingle = React.useMemo(() => {
    if (isMultiple) {
      return null;
    }

    return isControlled && !isReadonlyDateArray(value)
      ? parseDateValue(value, {
          valueFormat,
          locale: resolvedLocale,
          type,
        })
      : uncontrolledSingle;
  }, [isMultiple, isControlled, value, valueFormat, resolvedLocale, type, uncontrolledSingle]);

  const committedMultiple = React.useMemo(() => {
    if (!isMultiple) {
      return [];
    }

    return isControlled
      ? parseMultipleDateValues(value, { valueFormat, locale: resolvedLocale, type })
      : uncontrolledMultiple;
  }, [isMultiple, isControlled, value, valueFormat, resolvedLocale, type, uncontrolledMultiple]);

  const isOpenControlled =
    Object.prototype.hasOwnProperty.call(props, "open") &&
    (openProp !== undefined || defaultOpen === undefined);

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState<boolean>(Boolean(defaultOpen));
  const isOpen = isOpenControlled ? Boolean(openProp) : uncontrolledOpen;

  const [draftSingle, setDraftSingle] = React.useState<Dayjs | null>(null);
  const [hasDraftSingle, setHasDraftSingle] = React.useState(false);
  const [draftMultiple, setDraftMultiple] = React.useState<Dayjs[] | null>(null);

  const [panelMonth, setPanelMonth] = React.useState<Dayjs>(() =>
    resolveDefaultPanelAnchor(
      isMultiple ? committedMultiple[0] : committedSingle,
      defaultPickerValue,
      resolvedLocale,
    ),
  );

  const handleOpenChange = (nextOpen: boolean) => {
    if ((disabled || readOnly) && nextOpen) {
      return;
    }

    if (nextOpen) {
      setPanelMonth(
        resolveDefaultPanelAnchor(
          isMultiple ? committedMultiple[0] : committedSingle,
          defaultPickerValue,
          resolvedLocale,
        ),
      );

      if (effectiveShowConfirm) {
        if (isMultiple) {
          setDraftMultiple(committedMultiple);
        } else {
          setDraftSingle(committedSingle);
          setHasDraftSingle(true);
        }
      }
    } else {
      setDraftSingle(null);
      setHasDraftSingle(false);
      setDraftMultiple(null);
    }

    if (!isOpenControlled) {
      setUncontrolledOpen(nextOpen);
    }

    onOpenChange?.(nextOpen);
  };

  const emitSingle = (nextDate: Dayjs) => {
    if (!isControlled) {
      setUncontrolledSingle(nextDate);
    }

    const serialized = serializeDateOutput(nextDate, valueFormat, resolvedLocale);
    invokePickerChange(onChange, serialized);
  };

  const emitMultiple = (nextList: Dayjs[]) => {
    if (!isControlled) {
      setUncontrolledMultiple(nextList);
    }

    const serialized = nextList.map((d) => serializeDateOutput(d, valueFormat, resolvedLocale));
    // SAFETY: `serializeDateOutput` returns uniformly `Dayjs[]` or `string[]` matching `valueFormat` presence.
    invokePickerChange(onChange, serialized as Dayjs[] | string[]);
  };

  const emitCleared = () => {
    if (!isControlled) {
      if (isMultiple) {
        setUncontrolledMultiple([]);
      } else {
        setUncontrolledSingle(null);
      }
    }

    if (hasExplicitValueOnClear) {
      // SAFETY: `props.valueOnClear` is caller-provided for the `TClear` clear payload type.
      invokePickerChange(onChange, props.valueOnClear as PickerChangeArg);
    } else if (isMultiple) {
      invokePickerChange(onChange, []);
    } else {
      invokePickerChange(onChange, undefined);
    }

    onClear?.();
  };

  const handleClear = (event?: React.MouseEvent<HTMLButtonElement>) => {
    event?.stopPropagation();

    if (disabled || readOnly) {
      return;
    }

    setDraftSingle(null);
    setHasDraftSingle(false);
    setDraftMultiple(null);
    emitCleared();

    if (isOpen) {
      handleOpenChange(false);
    }
  };

  const handleCalendarSelect = (
    next: Dayjs | Dayjs[] | [Dayjs | null, Dayjs | null] | null | undefined,
  ) => {
    if (isMultiple) {
      const nextItems: ReadonlyArray<Dayjs | null> = Array.isArray(next) ? next : [];
      const nextList = nextItems.filter((item): item is Dayjs => dayjs.isDayjs(item));

      if (effectiveShowConfirm) {
        setDraftMultiple(nextList);

        return;
      }

      emitMultiple(nextList);

      if (effectiveCloseOnSelect) {
        handleOpenChange(false);
      }

      return;
    }

    const nextSingle = next && dayjs.isDayjs(next) ? next : null;

    if (!nextSingle) {
      return;
    }

    if (effectiveShowConfirm) {
      setDraftSingle(nextSingle);
      setHasDraftSingle(true);

      return;
    }

    emitSingle(nextSingle);

    if (effectiveCloseOnSelect) {
      handleOpenChange(false);
    }
  };

  const handleConfirm = () => {
    if (isMultiple) {
      const finalList = draftMultiple ?? committedMultiple;
      emitMultiple(finalList);
    } else if (hasDraftSingle && draftSingle) {
      emitSingle(draftSingle);
    } else if (hasDraftSingle && !draftSingle) {
      emitCleared();
    }

    handleOpenChange(false);
  };

  const hasValue = isMultiple ? committedMultiple.length > 0 : committedSingle !== null;
  const showClear = Boolean(clearable && hasValue && !disabled && !readOnly);

  const formattedDisplayText = React.useMemo(() => {
    if (isMultiple) {
      if (committedMultiple.length === 0) {
        return null;
      }

      return committedMultiple
        .map((d) => formatDateValue(d, displayFormat, resolvedLocale))
        .join(", ");
    }

    if (!committedSingle) {
      return null;
    }

    return formatDateValue(committedSingle, displayFormat, resolvedLocale);
  }, [isMultiple, committedMultiple, committedSingle, displayFormat, resolvedLocale]);

  const calendarSelected = isMultiple
    ? (draftMultiple ?? committedMultiple)
    : hasDraftSingle
      ? draftSingle
      : committedSingle;

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <div
        data-slot="date-picker"
        data-readonly={readOnly ? "true" : undefined}
        className={cn("relative inline-flex w-60 items-center", className)}
      >
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              size={size}
              disabled={disabled}
              data-readonly={readOnly ? "true" : undefined}
              aria-label={ariaLabel}
              aria-describedby={ariaDescribedBy}
              aria-invalid={ariaInvalid}
              data-empty={!hasValue}
              className={cn(
                "w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground",
                showClear && "pr-8",
                readOnly && "cursor-default bg-muted/30",
              )}
              {...calendarIcon.triggerProps}
            />
          }
        >
          {prefixIcon ?? (
            <CalendarIcon {...calendarIcon.iconProps} data-icon="inline-start" size={16} />
          )}
          <span className="min-w-0 flex-1 truncate">{formattedDisplayText ?? placeholder}</span>
        </PopoverTrigger>
        {showClear && (
          <Button
            type="button"
            variant="plain"
            size="icon-xs"
            data-slot="date-picker-clear"
            aria-label="Clear selection"
            onClick={handleClear}
            className="absolute inset-y-0 right-2 my-auto size-5 rounded-sm focus-visible:ring-1 [&_svg:not([class*='size-'])]:size-3.5"
          >
            {clearIcon ?? <XIcon aria-hidden="true" />}
          </Button>
        )}
      </div>

      <PopoverContent className="w-auto p-0" align={align}>
        <div className="flex flex-col">
          <div className="flex flex-col sm:flex-row">
            {shortcuts && shortcuts.length > 0 && (
              <div
                data-slot="date-picker-shortcuts"
                className="flex flex-col gap-1 border-b border-border p-2 sm:border-r sm:border-b-0"
              >
                {shortcuts.map((shortcut, idx) => {
                  const rawTarget = isFunction(shortcut.value) ? shortcut.value() : shortcut.value;

                  if (isMultiple) {
                    const parsedList = parseMultipleDateValues(rawTarget, {
                      locale: resolvedLocale,
                      type,
                    });

                    const shortcutDisabled =
                      parsedList.length === 0 ||
                      parsedList.some((d) =>
                        isPeriodDisabled(d, calendarView, disabledDate, resolvedLocale),
                      );

                    return (
                      <Button
                        key={`${shortcut.text}-${idx}`}
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={shortcutDisabled}
                        onClick={() => {
                          if (shortcutDisabled) {
                            return;
                          }

                          if (parsedList[0]) {
                            setPanelMonth(parsedList[0]);
                          }

                          if (effectiveShowConfirm) {
                            setDraftMultiple(parsedList);

                            return;
                          }

                          emitMultiple(parsedList);

                          if (effectiveCloseOnSelect) {
                            handleOpenChange(false);
                          }
                        }}
                        className="justify-start px-2.5 text-left font-normal whitespace-nowrap"
                      >
                        {shortcut.text}
                      </Button>
                    );
                  }

                  const parsedSingle = Array.isArray(rawTarget)
                    ? null
                    : parseDateValue(rawTarget, {
                        locale: resolvedLocale,
                        type,
                      });

                  const shortcutDisabled =
                    !parsedSingle ||
                    isPeriodDisabled(parsedSingle, calendarView, disabledDate, resolvedLocale);

                  return (
                    <Button
                      key={`${shortcut.text}-${idx}`}
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={shortcutDisabled}
                      onClick={() => {
                        if (!parsedSingle || shortcutDisabled) {
                          return;
                        }

                        setPanelMonth(parsedSingle);

                        if (effectiveShowConfirm) {
                          setDraftSingle(parsedSingle);
                          setHasDraftSingle(true);

                          return;
                        }

                        emitSingle(parsedSingle);

                        if (effectiveCloseOnSelect) {
                          handleOpenChange(false);
                        }
                      }}
                      className="justify-start px-2.5 text-left font-normal whitespace-nowrap"
                    >
                      {shortcut.text}
                    </Button>
                  );
                })}
              </div>
            )}

            <Calendar
              view={calendarView}
              mode={isMultiple ? "multiple" : "single"}
              selected={calendarSelected}
              onSelect={handleCalendarSelect}
              month={panelMonth}
              onMonthChange={setPanelMonth}
              showOutsideDays={showOutsideDays}
              disabledDate={disabledDate}
              renderCell={renderCell}
              cellClassName={cellClassName}
              locale={resolvedLocale}
              prevMonthIcon={prevMonthIcon}
              nextMonthIcon={nextMonthIcon}
              prevYearIcon={prevYearIcon}
              nextYearIcon={nextYearIcon}
            />
          </div>

          {effectiveShowFooter && (
            <div
              data-slot="date-picker-footer"
              className="flex items-center justify-end gap-2 border-t border-border px-3 py-2"
            >
              <Button type="button" variant="ghost" size="sm" onClick={() => handleClear()}>
                Clear
              </Button>
              {effectiveShowConfirm && (
                <Button type="button" size="sm" onClick={handleConfirm}>
                  Confirm
                </Button>
              )}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Date-range picker supporting `daterange`, `monthrange`, `yearrange`, and `quarterrange`
 * with dynamic `onCalendarChange`, `unlinkPanels`, `singlePanel`, `defaultTime`, and `shortcuts`.
 */
function DateRangePicker<TClear = undefined>(
  props: DateRangePickerFormattedProps<TClear>,
): React.JSX.Element;
function DateRangePicker<TClear = undefined>(
  props: DateRangePickerDayjsProps<TClear>,
): React.JSX.Element;
function DateRangePicker(props: DateRangePickerProps): React.JSX.Element;
function DateRangePicker(props: DateRangePickerProps): React.JSX.Element {
  const calendarIcon = useAnimatedIcon({
    initial: true,
    hover: true,
    enabled: !(props.disabled || props.readOnly),
  });

  const {
    id,
    type = "daterange",
    value,
    defaultValue,
    onChange,
    startPlaceholder = "Start date",
    endPlaceholder = "End date",
    rangeSeparator = "-",
    format,
    valueFormat,
    locale,
    shortcuts,
    disabledDate,
    defaultPickerValue,
    unlinkPanels = false,
    singlePanel = false,
    numberOfMonths = 2,
    defaultTime,
    onCalendarChange,
    disabled = false,
    readOnly = false,
    size = "default",
    clearable = true,
    onClear,
    showFooter,
    showConfirm,
    closeOnSelect,
    renderCell,
    cellClassName,
    prefixIcon,
    clearIcon,
    prevMonthIcon,
    nextMonthIcon,
    prevYearIcon,
    nextYearIcon,
    showOutsideDays = true,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    className,
    align = "start",
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  } = props;

  const resolvedLocale = resolveLocale(locale);
  const calendarView = getCalendarViewForRangePicker(type);
  const displayFormat = format ?? getDefaultDisplayFormat(type);
  const effectiveShowConfirm = showConfirm ?? false;
  const effectiveShowFooter = showFooter ?? effectiveShowConfirm;
  const effectiveCloseOnSelect = closeOnSelect ?? !effectiveShowConfirm;
  const hasExplicitValueOnClear = "valueOnClear" in props && props.valueOnClear !== undefined;

  const isControlled =
    Object.prototype.hasOwnProperty.call(props, "value") &&
    (value !== undefined || defaultValue === undefined);

  const [uncontrolledRange, setUncontrolledRange] = React.useState<[Dayjs | null, Dayjs | null]>(
    () => parseRangeDateValues(defaultValue, { valueFormat, locale: resolvedLocale, type }),
  );

  const committedRange: [Dayjs | null, Dayjs | null] = React.useMemo(() => {
    if (isControlled) {
      return parseRangeDateValues(value, { valueFormat, locale: resolvedLocale, type });
    }

    return uncontrolledRange;
  }, [isControlled, value, valueFormat, resolvedLocale, type, uncontrolledRange]);

  const isOpenControlled =
    Object.prototype.hasOwnProperty.call(props, "open") &&
    (openProp !== undefined || defaultOpen === undefined);

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState<boolean>(Boolean(defaultOpen));
  const isOpen = isOpenControlled ? Boolean(openProp) : uncontrolledOpen;

  const [draftRange, setDraftRange] = React.useState<[Dayjs | null, Dayjs | null] | null>(null);

  const [panelMonth, setPanelMonth] = React.useState<Dayjs>(() =>
    resolveDefaultPanelAnchor(
      committedRange[0] ?? committedRange[1],
      defaultPickerValue,
      resolvedLocale,
    ),
  );

  const handleOpenChange = (nextOpen: boolean) => {
    if ((disabled || readOnly) && nextOpen) {
      return;
    }

    if (nextOpen) {
      setPanelMonth(
        resolveDefaultPanelAnchor(
          committedRange[0] ?? committedRange[1],
          defaultPickerValue,
          resolvedLocale,
        ),
      );
      setDraftRange(null);
    } else if (draftRange !== null) {
      setDraftRange(null);
      onCalendarChange?.(committedRange);
    }

    if (!isOpenControlled) {
      setUncontrolledOpen(nextOpen);
    }

    onOpenChange?.(nextOpen);
  };

  const commitRange = (start: Dayjs, end: Dayjs) => {
    if (!isControlled) {
      setUncontrolledRange([start, end]);
    }

    const serialized: [Dayjs | string, Dayjs | string] = [
      serializeDateOutput(start, valueFormat, resolvedLocale),
      serializeDateOutput(end, valueFormat, resolvedLocale),
    ];

    // SAFETY: `serializeDateOutput` yields matching tuple `[Dayjs, Dayjs]` or `[string, string]` per `valueFormat`.
    invokePickerChange(onChange, serialized as [Dayjs, Dayjs] | [string, string]);
  };

  const emitCleared = () => {
    if (!isControlled) {
      setUncontrolledRange([null, null]);
    }

    onCalendarChange?.([null, null]);

    if (hasExplicitValueOnClear) {
      // SAFETY: `props.valueOnClear` is caller-provided for the `TClear` clear payload type.
      invokePickerChange(onChange, props.valueOnClear as PickerChangeArg);
    } else {
      invokePickerChange(onChange, undefined);
    }

    onClear?.();
  };

  const handleClear = (event?: React.MouseEvent<HTMLButtonElement>) => {
    event?.stopPropagation();

    if (disabled || readOnly) {
      return;
    }

    setDraftRange(null);
    emitCleared();

    if (isOpen) {
      if (!isOpenControlled) {
        setUncontrolledOpen(false);
      }

      onOpenChange?.(false);
    }
  };

  const handleCalendarSelect = (
    next: Dayjs | Dayjs[] | [Dayjs | null, Dayjs | null] | null | undefined,
  ) => {
    if (!Array.isArray(next) || next.length !== 2) {
      return;
    }

    const [rawStart, rawEnd] = [next[0] ?? null, next[1] ?? null];

    if (rawStart && !rawEnd) {
      const nextDraft: [Dayjs | null, Dayjs | null] = [rawStart, null];
      setDraftRange(nextDraft);
      onCalendarChange?.(nextDraft);

      return;
    }

    if (rawStart && rawEnd) {
      const [orderedStart, orderedEnd] = rawEnd.isBefore(rawStart)
        ? [rawEnd, rawStart]
        : [rawStart, rawEnd];

      const finalStart =
        defaultTime?.[0] !== undefined
          ? applyDefaultTime(orderedStart, defaultTime[0])
          : orderedStart;

      const finalEnd =
        defaultTime?.[1] !== undefined ? applyDefaultTime(orderedEnd, defaultTime[1]) : orderedEnd;

      onCalendarChange?.([finalStart, finalEnd]);

      if (effectiveShowConfirm) {
        setDraftRange([finalStart, finalEnd]);

        return;
      }

      commitRange(finalStart, finalEnd);
      setDraftRange(null);

      if (effectiveCloseOnSelect) {
        if (!isOpenControlled) {
          setUncontrolledOpen(false);
        }

        onOpenChange?.(false);
      }
    }
  };

  const handleConfirm = () => {
    const target = draftRange ?? committedRange;

    if (target[0] && target[1]) {
      commitRange(target[0], target[1]);
    }

    setDraftRange(null);

    if (!isOpenControlled) {
      setUncontrolledOpen(false);
    }

    onOpenChange?.(false);
  };

  const hasValue = Boolean(committedRange[0] || committedRange[1]);
  const showClear = Boolean(clearable && hasValue && !disabled && !readOnly);
  const activeSelected = draftRange ?? committedRange;

  const startText = committedRange[0]
    ? formatDateValue(committedRange[0], displayFormat, resolvedLocale)
    : null;

  const endText = committedRange[1]
    ? formatDateValue(committedRange[1], displayFormat, resolvedLocale)
    : null;

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <div
        data-slot="date-range-picker"
        data-readonly={readOnly ? "true" : undefined}
        className={cn("relative inline-flex w-72 items-center", className)}
      >
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              size={size}
              disabled={disabled}
              data-readonly={readOnly ? "true" : undefined}
              aria-label={ariaLabel}
              aria-describedby={ariaDescribedBy}
              aria-invalid={ariaInvalid}
              data-empty={!hasValue}
              className={cn(
                "w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground",
                showClear && "pr-8",
                readOnly && "cursor-default bg-muted/30",
              )}
              {...calendarIcon.triggerProps}
            />
          }
        >
          {prefixIcon ?? (
            <CalendarIcon {...calendarIcon.iconProps} data-icon="inline-start" size={16} />
          )}
          <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
            <span className={cn("truncate", !startText && "text-muted-foreground")}>
              {startText ?? startPlaceholder}
            </span>
            <span aria-hidden="true" className="shrink-0 text-muted-foreground">
              {rangeSeparator}
            </span>
            <span className={cn("truncate", !endText && "text-muted-foreground")}>
              {endText ?? endPlaceholder}
            </span>
          </span>
        </PopoverTrigger>
        {showClear && (
          <Button
            type="button"
            variant="plain"
            size="icon-xs"
            data-slot="date-range-picker-clear"
            aria-label="Clear selection"
            onClick={handleClear}
            className="absolute inset-y-0 right-2 my-auto size-5 rounded-sm focus-visible:ring-1 [&_svg:not([class*='size-'])]:size-3.5"
          >
            {clearIcon ?? <XIcon aria-hidden="true" />}
          </Button>
        )}
      </div>

      <PopoverContent className="w-auto p-0" align={align}>
        <div className="flex flex-col">
          <div className="flex flex-col sm:flex-row">
            {shortcuts && shortcuts.length > 0 && (
              <div
                data-slot="date-range-picker-shortcuts"
                className="flex flex-col gap-1 border-b border-border p-2 sm:border-r sm:border-b-0"
              >
                {shortcuts.map((shortcut, idx) => {
                  const rawTarget = isFunction(shortcut.value) ? shortcut.value() : shortcut.value;

                  const rawStart = Array.isArray(rawTarget) ? rawTarget[0] : null;
                  const rawEnd = Array.isArray(rawTarget) ? rawTarget[1] : null;

                  const parsedStart = parseDateValue(rawStart, {
                    locale: resolvedLocale,
                    type,
                  });

                  const parsedEnd = parseDateValue(rawEnd, {
                    locale: resolvedLocale,
                    type,
                  });

                  const shortcutDisabled =
                    !parsedStart ||
                    !parsedEnd ||
                    isPeriodDisabled(parsedStart, calendarView, disabledDate, resolvedLocale) ||
                    isPeriodDisabled(parsedEnd, calendarView, disabledDate, resolvedLocale);

                  return (
                    <Button
                      key={`${shortcut.text}-${idx}`}
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={shortcutDisabled}
                      onClick={() => {
                        if (!parsedStart || !parsedEnd || shortcutDisabled) {
                          return;
                        }

                        const [finalStart, finalEnd] = parsedEnd.isBefore(parsedStart)
                          ? [parsedEnd, parsedStart]
                          : [parsedStart, parsedEnd];

                        setPanelMonth(finalStart);
                        onCalendarChange?.([finalStart, finalEnd]);

                        if (effectiveShowConfirm) {
                          setDraftRange([finalStart, finalEnd]);

                          return;
                        }

                        commitRange(finalStart, finalEnd);
                        setDraftRange(null);

                        if (effectiveCloseOnSelect) {
                          if (!isOpenControlled) {
                            setUncontrolledOpen(false);
                          }

                          onOpenChange?.(false);
                        }
                      }}
                      className="justify-start px-2.5 text-left font-normal whitespace-nowrap"
                    >
                      {shortcut.text}
                    </Button>
                  );
                })}
              </div>
            )}

            <Calendar
              view={calendarView}
              mode="range"
              selected={activeSelected}
              onSelect={handleCalendarSelect}
              month={panelMonth}
              onMonthChange={setPanelMonth}
              numberOfMonths={singlePanel ? 1 : numberOfMonths}
              singlePanel={singlePanel}
              unlinkPanels={unlinkPanels}
              showOutsideDays={showOutsideDays}
              disabledDate={disabledDate}
              renderCell={renderCell}
              cellClassName={cellClassName}
              locale={resolvedLocale}
              prevMonthIcon={prevMonthIcon}
              nextMonthIcon={nextMonthIcon}
              prevYearIcon={prevYearIcon}
              nextYearIcon={nextYearIcon}
            />
          </div>

          {effectiveShowFooter && (
            <div
              data-slot="date-range-picker-footer"
              className="flex items-center justify-end gap-2 border-t border-border px-3 py-2"
            >
              <Button type="button" variant="ghost" size="sm" onClick={() => handleClear()}>
                Clear
              </Button>
              {effectiveShowConfirm && (
                <Button
                  type="button"
                  size="sm"
                  disabled={!activeSelected[0] || !activeSelected[1]}
                  onClick={handleConfirm}
                >
                  Confirm
                </Button>
              )}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export { DatePicker, DateRangePicker };
