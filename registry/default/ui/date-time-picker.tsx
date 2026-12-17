"use client";

import * as React from "react";
import { CalendarClockIcon } from "@animateicons/react/lucide";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAnimatedIcon } from "@/hooks/use-animated-icon";
import {
  applyDefaultTime,
  dayjs,
  formatDateValue,
  getDefaultDisplayFormat,
  isPeriodDisabled,
  parseDateValue,
  parseTimeParts,
  resolveLocale,
  serializeDateOutput,
  type CalendarCellContext,
  type DateLike,
  type DateShortcut,
  type Dayjs,
  type LocaleInput,
  type PickerSize,
  type TimeParts,
} from "@/lib/date";
import { cn, isFunction, type DataValue } from "@/lib/utils";

const HOURS = Array.from({ length: 24 }, (_, idx) => idx);
const MINUTES_OR_SECONDS = Array.from({ length: 60 }, (_, idx) => idx);

interface DateTimePickerBaseProps {
  /** Associates the trigger button with an external `<Label htmlFor={id}>` or `<FieldLabel htmlFor={id}>`. */
  id?: string;
  /** Display format string for the trigger label; defaults to `"YYYY-MM-DD HH:mm:ss"`. */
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
  /** Shows a sibling clear button (and footer Clear button) when enabled and interactive. */
  clearable?: boolean;
  /** Callback invoked when the selection is cleared. */
  onClear?: () => void;
  /** Controls footer visibility (defaults to `true`). */
  showFooter?: boolean;
  /** Holds selection in a draft until Confirm is clicked (defaults to `true`). */
  showConfirm?: boolean;
  /** Closes the popover after selection when `showConfirm` is false. */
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
  /** Shows leading/trailing adjacent-month days in the calendar grid. */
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

export interface DateTimePickerDayjsProps<TClear = undefined> extends DateTimePickerBaseProps {
  valueFormat?: undefined;
  value?: DateLike | null;
  defaultValue?: DateLike | null;
  valueOnClear?: TClear;
  onChange?: (value: Dayjs | TClear) => void;
  placeholder?: string;
  defaultTime?: DateLike;
  shortcuts?: Array<DateShortcut<DateLike>>;
}

export interface DateTimePickerFormattedProps<TClear = undefined> extends DateTimePickerBaseProps {
  valueFormat: string;
  value?: DateLike | null;
  defaultValue?: DateLike | null;
  valueOnClear?: TClear;
  onChange?: (value: string | TClear) => void;
  placeholder?: string;
  defaultTime?: DateLike;
  shortcuts?: Array<DateShortcut<DateLike>>;
}

export type DateTimePickerProps =
  | DateTimePickerDayjsProps<unknown>
  | DateTimePickerFormattedProps<unknown>;

export interface DateTimeRangePickerDayjsProps<TClear = undefined> extends DateTimePickerBaseProps {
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

export interface DateTimeRangePickerFormattedProps<
  TClear = undefined,
> extends DateTimePickerBaseProps {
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

export type DateTimeRangePickerProps =
  | DateTimeRangePickerDayjsProps<unknown>
  | DateTimeRangePickerFormattedProps<unknown>;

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

type PickerChangeArg = Dayjs | [Dayjs, Dayjs] | string | [string, string] | DataValue | DateLike;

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

function getTimePartsFromDayjs(date: Dayjs | null | undefined): TimeParts | null {
  if (!date || !date.isValid()) {
    return null;
  }

  return {
    hour: date.hour(),
    minute: date.minute(),
    second: date.second(),
  };
}

function applyTimeParts(date: Dayjs, parts: TimeParts): Dayjs {
  return date.hour(parts.hour).minute(parts.minute).second(parts.second).millisecond(0);
}

function formatTimePreview(parts: TimeParts | null): string {
  if (!parts) {
    return "--:--:--";
  }

  return `${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}:${String(parts.second).padStart(2, "0")}`;
}

interface TimeColumnProps {
  shortLabel: string;
  ariaLabel: string;
  values: number[];
  selectedValue: number | null;
  onSelect: (value: number) => void;
  heightClassName?: string;
}

function TimeColumn({
  shortLabel,
  ariaLabel,
  values,
  selectedValue,
  onSelect,
  heightClassName = "h-56",
}: TimeColumnProps) {
  return (
    <div className="flex flex-col items-center">
      <span
        aria-hidden="true"
        className="pb-1 text-[0.7rem] font-medium text-muted-foreground select-none"
      >
        {shortLabel}
      </span>
      <ScrollArea className={cn("w-12 rounded-md border border-border", heightClassName)}>
        <div role="group" aria-label={ariaLabel} className="flex flex-col gap-0.5 p-1">
          {values.map((val) => {
            const isSelected = selectedValue === val;

            return (
              <button
                key={val}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(val)}
                className={cn(
                  "inline-flex h-7 w-full shrink-0 items-center justify-center rounded-sm text-xs tabular-nums transition-colors select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  isSelected
                    ? "bg-primary font-medium text-primary-foreground"
                    : "text-foreground hover:bg-muted",
                )}
              >
                {String(val).padStart(2, "0")}
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}

interface TimeColumnsGroupProps {
  title: string;
  timeParts: TimeParts | null;
  labels: { hours: string; minutes: string; seconds: string };
  onChangePart: (part: keyof TimeParts, value: number) => void;
  heightClassName?: string;
  className?: string;
}

function TimeColumnsGroup({
  title,
  timeParts,
  labels,
  onChangePart,
  heightClassName,
  className,
}: TimeColumnsGroupProps) {
  return (
    <div className={cn("flex flex-col gap-2 p-3", className)}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">{title}</span>
        <span className="text-muted-foreground tabular-nums">{formatTimePreview(timeParts)}</span>
      </div>
      <div className="flex items-start gap-1.5">
        <TimeColumn
          shortLabel="Hr"
          ariaLabel={labels.hours}
          values={HOURS}
          selectedValue={timeParts ? timeParts.hour : null}
          onSelect={(val) => onChangePart("hour", val)}
          heightClassName={heightClassName}
        />
        <TimeColumn
          shortLabel="Min"
          ariaLabel={labels.minutes}
          values={MINUTES_OR_SECONDS}
          selectedValue={timeParts ? timeParts.minute : null}
          onSelect={(val) => onChangePart("minute", val)}
          heightClassName={heightClassName}
        />
        <TimeColumn
          shortLabel="Sec"
          ariaLabel={labels.seconds}
          values={MINUTES_OR_SECONDS}
          selectedValue={timeParts ? timeParts.second : null}
          onSelect={(val) => onChangePart("second", val)}
          heightClassName={heightClassName}
        />
      </div>
    </div>
  );
}

/**
 * Date and time picker combining a pure-`dayjs` calendar with scrollable `HH:mm:ss`
 * time columns, shortcuts, `defaultTime`, `Now`/`Clear`/`Confirm` footer, and strict ARIA markup.
 */
function DateTimePicker<TClear = undefined>(
  props: DateTimePickerFormattedProps<TClear>,
): React.JSX.Element;
function DateTimePicker<TClear = undefined>(
  props: DateTimePickerDayjsProps<TClear>,
): React.JSX.Element;
function DateTimePicker(props: DateTimePickerProps): React.JSX.Element;
function DateTimePicker(props: DateTimePickerProps): React.JSX.Element {
  const calendarIcon = useAnimatedIcon({
    initial: true,
    hover: true,
    enabled: !(props.disabled || props.readOnly),
  });

  const {
    id,
    value,
    defaultValue,
    onChange,
    placeholder = "Pick date & time",
    format,
    valueFormat,
    locale,
    shortcuts,
    disabledDate,
    defaultPickerValue,
    defaultTime,
    disabled = false,
    readOnly = false,
    size = "default",
    clearable = true,
    onClear,
    showFooter = true,
    showConfirm = true,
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
  const displayFormat = format ?? getDefaultDisplayFormat("datetime");
  const effectiveShowConfirm = showConfirm;
  const effectiveShowFooter = showFooter;
  const effectiveCloseOnSelect = closeOnSelect ?? !effectiveShowConfirm;
  const hasExplicitValueOnClear = "valueOnClear" in props && props.valueOnClear !== undefined;

  const isControlled =
    Object.prototype.hasOwnProperty.call(props, "value") &&
    (value !== undefined || defaultValue === undefined);

  const [uncontrolledValue, setUncontrolledValue] = React.useState<Dayjs | null>(() =>
    parseDateValue(defaultValue, { valueFormat, locale: resolvedLocale, type: "datetime" }),
  );

  const committedValue = React.useMemo(
    () =>
      isControlled
        ? parseDateValue(value, { valueFormat, locale: resolvedLocale, type: "datetime" })
        : uncontrolledValue,
    [isControlled, value, valueFormat, resolvedLocale, uncontrolledValue],
  );

  const isOpenControlled =
    Object.prototype.hasOwnProperty.call(props, "open") &&
    (openProp !== undefined || defaultOpen === undefined);

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState<boolean>(Boolean(defaultOpen));
  const isOpen = isOpenControlled ? Boolean(openProp) : uncontrolledOpen;

  const [draftValue, setDraftValue] = React.useState<Dayjs | null>(null);
  const [hasDraft, setHasDraft] = React.useState(false);
  const [hasEditedTime, setHasEditedTime] = React.useState(false);
  const [pendingTime, setPendingTime] = React.useState<TimeParts | null>(null);

  const [panelMonth, setPanelMonth] = React.useState<Dayjs>(() =>
    resolveDefaultPanelAnchor(committedValue, defaultPickerValue, resolvedLocale),
  );

  const handleOpenChange = (nextOpen: boolean) => {
    if ((disabled || readOnly) && nextOpen) {
      return;
    }

    if (nextOpen) {
      setPanelMonth(resolveDefaultPanelAnchor(committedValue, defaultPickerValue, resolvedLocale));
      setHasEditedTime(false);
      setPendingTime(null);

      if (effectiveShowConfirm) {
        setDraftValue(committedValue);
        setHasDraft(true);
      } else {
        setDraftValue(null);
        setHasDraft(false);
      }
    } else {
      setDraftValue(null);
      setHasDraft(false);
      setHasEditedTime(false);
      setPendingTime(null);
    }

    if (!isOpenControlled) {
      setUncontrolledOpen(nextOpen);
    }

    onOpenChange?.(nextOpen);
  };

  const emitValue = (nextDate: Dayjs) => {
    const normalized = nextDate.locale(resolvedLocale).millisecond(0);

    if (!isControlled) {
      setUncontrolledValue(normalized);
    }

    const serialized = serializeDateOutput(normalized, valueFormat, resolvedLocale);
    invokePickerChange(onChange, serialized);
  };

  const emitCleared = () => {
    if (!isControlled) {
      setUncontrolledValue(null);
    }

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

    setDraftValue(null);
    setHasDraft(false);
    setHasEditedTime(false);
    setPendingTime(null);
    emitCleared();

    if (isOpen) {
      handleOpenChange(false);
    }
  };

  const activeDate = hasDraft ? draftValue : committedValue;

  const activeTimeParts = getTimePartsFromDayjs(activeDate) ??
    pendingTime ??
    parseTimeParts(defaultTime) ?? { hour: 0, minute: 0, second: 0 };

  const handleCalendarSelect = (
    next: Dayjs | Dayjs[] | [Dayjs | null, Dayjs | null] | null | undefined,
  ) => {
    const clickedDay = next && dayjs.isDayjs(next) ? next : null;

    if (!clickedDay) {
      return;
    }

    let nextDateTime: Dayjs;

    if (activeDate) {
      nextDateTime = applyTimeParts(clickedDay, {
        hour: activeDate.hour(),
        minute: activeDate.minute(),
        second: activeDate.second(),
      });
    } else if (hasEditedTime && pendingTime) {
      nextDateTime = applyTimeParts(clickedDay, pendingTime);
    } else if (defaultTime !== undefined) {
      nextDateTime = applyDefaultTime(clickedDay, defaultTime);
    } else {
      nextDateTime = clickedDay.hour(0).minute(0).second(0).millisecond(0);
    }

    if (effectiveShowConfirm) {
      setDraftValue(nextDateTime);
      setHasDraft(true);

      return;
    }

    emitValue(nextDateTime);

    if (effectiveCloseOnSelect) {
      handleOpenChange(false);
    }
  };

  const handleTimePartChange = (part: keyof TimeParts, val: number) => {
    setHasEditedTime(true);

    if (activeDate) {
      const updated = activeDate.set(part, val).millisecond(0);

      if (effectiveShowConfirm) {
        setDraftValue(updated);
        setHasDraft(true);
      } else {
        emitValue(updated);
      }

      return;
    }

    const baseParts = pendingTime ??
      parseTimeParts(defaultTime) ?? { hour: 0, minute: 0, second: 0 };

    const nextParts: TimeParts = { ...baseParts, [part]: val };
    setPendingTime(nextParts);

    if (!effectiveShowConfirm) {
      const fallbackDay = resolveDefaultPanelAnchor(null, defaultPickerValue, resolvedLocale);

      if (!isPeriodDisabled(fallbackDay, "date", disabledDate, resolvedLocale)) {
        emitValue(applyTimeParts(fallbackDay, nextParts));
      }
    }
  };

  const handleNow = () => {
    const now = dayjs().locale(resolvedLocale).millisecond(0);

    if (isPeriodDisabled(now, "date", disabledDate, resolvedLocale)) {
      return;
    }

    setPanelMonth(now);
    setHasEditedTime(true);

    if (effectiveShowConfirm) {
      setDraftValue(now);
      setHasDraft(true);

      return;
    }

    emitValue(now);

    if (effectiveCloseOnSelect) {
      handleOpenChange(false);
    }
  };

  const handleConfirm = () => {
    const finalDate = hasDraft ? draftValue : committedValue;

    if (finalDate) {
      emitValue(finalDate);
    }

    handleOpenChange(false);
  };

  const isNowDisabled = isPeriodDisabled(
    dayjs().locale(resolvedLocale),
    "date",
    disabledDate,
    resolvedLocale,
  );

  const hasValue = committedValue !== null;
  const showClear = Boolean(clearable && hasValue && !disabled && !readOnly);

  const formattedDisplayText = committedValue
    ? formatDateValue(committedValue, displayFormat, resolvedLocale)
    : null;

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <div
        data-slot="date-time-picker"
        data-readonly={readOnly ? "true" : undefined}
        className={cn("relative inline-flex w-64 items-center", className)}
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
            <CalendarClockIcon {...calendarIcon.iconProps} data-icon="inline-start" size={16} />
          )}
          <span className="min-w-0 flex-1 truncate">{formattedDisplayText ?? placeholder}</span>
        </PopoverTrigger>
        {showClear && (
          <Button
            type="button"
            variant="plain"
            size="icon-xs"
            data-slot="date-time-picker-clear"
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
                data-slot="date-time-picker-shortcuts"
                className="flex flex-col gap-1 border-b border-border p-2 sm:border-r sm:border-b-0"
              >
                {shortcuts.map((shortcut, idx) => {
                  const rawTarget = isFunction(shortcut.value) ? shortcut.value() : shortcut.value;

                  const parsedTarget = parseDateValue(rawTarget, {
                    locale: resolvedLocale,
                    type: "datetime",
                  });

                  const shortcutDisabled =
                    !parsedTarget ||
                    isPeriodDisabled(parsedTarget, "date", disabledDate, resolvedLocale);

                  return (
                    <Button
                      key={`${shortcut.text}-${idx}`}
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={shortcutDisabled}
                      onClick={() => {
                        if (!parsedTarget || shortcutDisabled) {
                          return;
                        }

                        const normalized = parsedTarget.millisecond(0);
                        setPanelMonth(normalized);
                        setHasEditedTime(true);

                        if (effectiveShowConfirm) {
                          setDraftValue(normalized);
                          setHasDraft(true);

                          return;
                        }

                        emitValue(normalized);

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
              view="date"
              mode="single"
              selected={activeDate}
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

            <TimeColumnsGroup
              title="Time"
              timeParts={activeDate || hasEditedTime ? activeTimeParts : null}
              labels={{ hours: "Hours", minutes: "Minutes", seconds: "Seconds" }}
              onChangePart={handleTimePartChange}
              className="border-t border-border sm:border-t-0 sm:border-l"
            />
          </div>

          {effectiveShowFooter && (
            <div
              data-slot="date-time-picker-footer"
              className="flex items-center justify-between gap-2 border-t border-border px-3 py-2"
            >
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isNowDisabled}
                onClick={handleNow}
              >
                Now
              </Button>
              <div className="flex items-center gap-2">
                {clearable && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => handleClear()}>
                    Clear
                  </Button>
                )}
                {effectiveShowConfirm && (
                  <Button type="button" size="sm" disabled={!activeDate} onClick={handleConfirm}>
                    Confirm
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Date and time range picker combining dual/single pure-`dayjs` calendar panels
 * with independent Start & End `HH:mm:ss` time columns, `defaultTime`, `shortcuts`,
 * `unlinkPanels`, `singlePanel`, and dynamic `onCalendarChange`.
 */
function DateTimeRangePicker<TClear = undefined>(
  props: DateTimeRangePickerFormattedProps<TClear>,
): React.JSX.Element;
function DateTimeRangePicker<TClear = undefined>(
  props: DateTimeRangePickerDayjsProps<TClear>,
): React.JSX.Element;
function DateTimeRangePicker(props: DateTimeRangePickerProps): React.JSX.Element;
function DateTimeRangePicker(props: DateTimeRangePickerProps): React.JSX.Element {
  const calendarIcon = useAnimatedIcon({
    initial: true,
    hover: true,
    enabled: !(props.disabled || props.readOnly),
  });

  const {
    id,
    value,
    defaultValue,
    onChange,
    startPlaceholder = "Start date & time",
    endPlaceholder = "End date & time",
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
    showFooter = true,
    showConfirm = true,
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
  const displayFormat = format ?? getDefaultDisplayFormat("datetimerange");
  const effectiveShowConfirm = showConfirm;
  const effectiveShowFooter = showFooter;
  const effectiveCloseOnSelect = closeOnSelect ?? !effectiveShowConfirm;
  const hasExplicitValueOnClear = "valueOnClear" in props && props.valueOnClear !== undefined;

  const isControlled =
    Object.prototype.hasOwnProperty.call(props, "value") &&
    (value !== undefined || defaultValue === undefined);

  const [uncontrolledRange, setUncontrolledRange] = React.useState<[Dayjs | null, Dayjs | null]>(
    () =>
      parseRangeDateValues(defaultValue, {
        valueFormat,
        locale: resolvedLocale,
        type: "datetimerange",
      }),
  );

  const committedRange: [Dayjs | null, Dayjs | null] = React.useMemo(() => {
    if (isControlled) {
      return parseRangeDateValues(value, {
        valueFormat,
        locale: resolvedLocale,
        type: "datetimerange",
      });
    }

    return uncontrolledRange;
  }, [isControlled, value, valueFormat, resolvedLocale, uncontrolledRange]);

  const isOpenControlled =
    Object.prototype.hasOwnProperty.call(props, "open") &&
    (openProp !== undefined || defaultOpen === undefined);

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState<boolean>(Boolean(defaultOpen));
  const isOpen = isOpenControlled ? Boolean(openProp) : uncontrolledOpen;

  const [draftRange, setDraftRange] = React.useState<[Dayjs | null, Dayjs | null] | null>(null);

  const [editedTimeFlags, setEditedTimeFlags] = React.useState<{ start: boolean; end: boolean }>({
    start: false,
    end: false,
  });

  const [pendingTime, setPendingTime] = React.useState<{
    start: TimeParts | null;
    end: TimeParts | null;
  }>({ start: null, end: null });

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
      setEditedTimeFlags({ start: false, end: false });
      setPendingTime({ start: null, end: null });
    } else {
      if (draftRange !== null) {
        setDraftRange(null);
        onCalendarChange?.(committedRange);
      }

      setEditedTimeFlags({ start: false, end: false });
      setPendingTime({ start: null, end: null });
    }

    if (!isOpenControlled) {
      setUncontrolledOpen(nextOpen);
    }

    onOpenChange?.(nextOpen);
  };

  const commitRange = (start: Dayjs, end: Dayjs) => {
    const normalizedStart = start.locale(resolvedLocale).millisecond(0);
    const normalizedEnd = end.locale(resolvedLocale).millisecond(0);

    const [orderedStart, orderedEnd] = normalizedEnd.isBefore(normalizedStart)
      ? [normalizedEnd, normalizedStart]
      : [normalizedStart, normalizedEnd];

    if (!isControlled) {
      setUncontrolledRange([orderedStart, orderedEnd]);
    }

    const serialized: [Dayjs | string, Dayjs | string] = [
      serializeDateOutput(orderedStart, valueFormat, resolvedLocale),
      serializeDateOutput(orderedEnd, valueFormat, resolvedLocale),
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
    setEditedTimeFlags({ start: false, end: false });
    setPendingTime({ start: null, end: null });
    emitCleared();

    if (isOpen) {
      if (!isOpenControlled) {
        setUncontrolledOpen(false);
      }

      onOpenChange?.(false);
    }
  };

  const activeSelected = draftRange ?? committedRange;

  const resolveBoundaryDateTime = (
    dayDate: Dayjs,
    boundary: "start" | "end",
    preservedSource: Dayjs | null,
  ): Dayjs => {
    const defaultBoundaryTime = boundary === "start" ? defaultTime?.[0] : defaultTime?.[1];
    const hasEdited = boundary === "start" ? editedTimeFlags.start : editedTimeFlags.end;
    const pendingBoundaryTime = boundary === "start" ? pendingTime.start : pendingTime.end;

    if (hasEdited && pendingBoundaryTime) {
      return applyTimeParts(dayDate, pendingBoundaryTime);
    }

    if (hasEdited && preservedSource) {
      return applyTimeParts(dayDate, {
        hour: preservedSource.hour(),
        minute: preservedSource.minute(),
        second: preservedSource.second(),
      });
    }

    if (defaultBoundaryTime !== undefined) {
      return applyDefaultTime(dayDate, defaultBoundaryTime);
    }

    if (preservedSource) {
      return applyTimeParts(dayDate, {
        hour: preservedSource.hour(),
        minute: preservedSource.minute(),
        second: preservedSource.second(),
      });
    }

    return dayDate.hour(0).minute(0).second(0).millisecond(0);
  };

  const handleCalendarSelect = (
    next: Dayjs | Dayjs[] | [Dayjs | null, Dayjs | null] | null | undefined,
  ) => {
    if (!Array.isArray(next) || next.length !== 2) {
      return;
    }

    const [rawStart, rawEnd] = [next[0] ?? null, next[1] ?? null];

    if (rawStart && !rawEnd) {
      const prevStart = draftRange?.[0] ?? null;
      const startWithTime = resolveBoundaryDateTime(rawStart, "start", prevStart);
      const nextDraft: [Dayjs | null, Dayjs | null] = [startWithTime, null];
      setDraftRange(nextDraft);
      onCalendarChange?.(nextDraft);

      return;
    }

    if (rawStart && rawEnd) {
      const [orderedRawStart, orderedRawEnd] = rawEnd.isBefore(rawStart, "day")
        ? [rawEnd, rawStart]
        : [rawStart, rawEnd];

      const prevStart = draftRange?.[0] ?? null;
      const prevEnd = draftRange?.[1] ?? null;
      const finalStart = resolveBoundaryDateTime(orderedRawStart, "start", prevStart);
      let finalEnd = resolveBoundaryDateTime(orderedRawEnd, "end", prevEnd);

      if (finalEnd.isBefore(finalStart)) {
        finalEnd = finalStart;
      }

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

  const handleBoundaryTimePartChange = (
    boundary: "start" | "end",
    part: keyof TimeParts,
    val: number,
  ) => {
    setEditedTimeFlags((prev) => ({ ...prev, [boundary]: true }));

    const currentRange = draftRange ?? committedRange;
    const currentBoundary = boundary === "start" ? currentRange[0] : currentRange[1];
    const defaultBoundaryTime = boundary === "start" ? defaultTime?.[0] : defaultTime?.[1];
    const existingPending = boundary === "start" ? pendingTime.start : pendingTime.end;

    const currentParts = getTimePartsFromDayjs(currentBoundary) ??
      existingPending ??
      parseTimeParts(defaultBoundaryTime) ?? { hour: 0, minute: 0, second: 0 };

    const nextParts: TimeParts = { ...currentParts, [part]: val };

    setPendingTime((prev) => ({ ...prev, [boundary]: nextParts }));

    if (currentBoundary) {
      const updatedBoundary = applyTimeParts(currentBoundary, nextParts);

      const nextRange: [Dayjs | null, Dayjs | null] =
        boundary === "start"
          ? [updatedBoundary, currentRange[1]]
          : [currentRange[0], updatedBoundary];

      if (effectiveShowConfirm) {
        setDraftRange(nextRange);
      } else if (nextRange[0] && nextRange[1]) {
        commitRange(nextRange[0], nextRange[1]);
        setDraftRange(null);
      } else {
        setDraftRange(nextRange);
      }
    }
  };

  const handleConfirm = () => {
    const target = draftRange ?? committedRange;

    if (target[0] && target[1]) {
      commitRange(target[0], target[1]);
    }

    setDraftRange(null);
    setEditedTimeFlags({ start: false, end: false });
    setPendingTime({ start: null, end: null });

    if (!isOpenControlled) {
      setUncontrolledOpen(false);
    }

    onOpenChange?.(false);
  };

  const hasValue = Boolean(committedRange[0] || committedRange[1]);
  const showClear = Boolean(clearable && hasValue && !disabled && !readOnly);

  const startText = committedRange[0]
    ? formatDateValue(committedRange[0], displayFormat, resolvedLocale)
    : null;

  const endText = committedRange[1]
    ? formatDateValue(committedRange[1], displayFormat, resolvedLocale)
    : null;

  const startTimeParts =
    getTimePartsFromDayjs(activeSelected[0]) ?? (editedTimeFlags.start ? pendingTime.start : null);

  const endTimeParts =
    getTimePartsFromDayjs(activeSelected[1]) ?? (editedTimeFlags.end ? pendingTime.end : null);

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <div
        data-slot="date-time-range-picker"
        data-readonly={readOnly ? "true" : undefined}
        className={cn("relative inline-flex w-96 max-w-full items-center", className)}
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
            <CalendarClockIcon {...calendarIcon.iconProps} data-icon="inline-start" size={16} />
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
            data-slot="date-time-range-picker-clear"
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
                data-slot="date-time-range-picker-shortcuts"
                className="flex flex-col gap-1 border-b border-border p-2 sm:border-r sm:border-b-0"
              >
                {shortcuts.map((shortcut, idx) => {
                  const rawTarget = isFunction(shortcut.value) ? shortcut.value() : shortcut.value;

                  const rawStart = Array.isArray(rawTarget) ? rawTarget[0] : null;
                  const rawEnd = Array.isArray(rawTarget) ? rawTarget[1] : null;

                  const parsedStart = parseDateValue(rawStart, {
                    locale: resolvedLocale,
                    type: "datetimerange",
                  });

                  const parsedEnd = parseDateValue(rawEnd, {
                    locale: resolvedLocale,
                    type: "datetimerange",
                  });

                  const shortcutDisabled =
                    !parsedStart ||
                    !parsedEnd ||
                    isPeriodDisabled(parsedStart, "date", disabledDate, resolvedLocale) ||
                    isPeriodDisabled(parsedEnd, "date", disabledDate, resolvedLocale);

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
                          ? [parsedEnd.millisecond(0), parsedStart.millisecond(0)]
                          : [parsedStart.millisecond(0), parsedEnd.millisecond(0)];

                        setPanelMonth(finalStart);
                        setEditedTimeFlags({ start: true, end: true });
                        setPendingTime({
                          start: getTimePartsFromDayjs(finalStart),
                          end: getTimePartsFromDayjs(finalEnd),
                        });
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

            <div className="flex flex-col">
              <Calendar
                view="date"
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

              <div className="flex flex-col border-t border-border sm:flex-row">
                <TimeColumnsGroup
                  title="Start time"
                  timeParts={startTimeParts}
                  labels={{
                    hours: "Start Hours",
                    minutes: "Start Minutes",
                    seconds: "Start Seconds",
                  }}
                  onChangePart={(part, val) => handleBoundaryTimePartChange("start", part, val)}
                  heightClassName="h-44"
                  className="flex-1"
                />
                <TimeColumnsGroup
                  title="End time"
                  timeParts={endTimeParts}
                  labels={{
                    hours: "End Hours",
                    minutes: "End Minutes",
                    seconds: "End Seconds",
                  }}
                  onChangePart={(part, val) => handleBoundaryTimePartChange("end", part, val)}
                  heightClassName="h-44"
                  className="flex-1 border-t border-border sm:border-t-0 sm:border-l"
                />
              </div>
            </div>
          </div>

          {effectiveShowFooter && (
            <div
              data-slot="date-time-range-picker-footer"
              className="flex items-center justify-end gap-2 border-t border-border px-3 py-2"
            >
              {clearable && (
                <Button type="button" variant="ghost" size="sm" onClick={() => handleClear()}>
                  Clear
                </Button>
              )}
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

export { DateTimePicker, DateTimeRangePicker };
