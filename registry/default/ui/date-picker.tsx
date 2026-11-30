"use client";

import * as React from "react";
import { format, type Locale } from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export type DatePickerCalendarProps = Omit<
  React.ComponentProps<typeof Calendar>,
  "mode" | "selected" | "onSelect" | "required"
>;

export interface DatePickerProps {
  /** Associates the trigger button with an external `<Label htmlFor={id}>` or `<FieldLabel htmlFor={id}>`. */
  id?: string;
  /** Controlled selected date. */
  date?: Date;
  /** Initial selected date for uncontrolled usage. */
  defaultDate?: Date;
  /** Callback fired when the selected date changes. */
  onDateChange?: (date: Date | undefined) => void;
  /** Placeholder text displayed when no date is selected. */
  placeholder?: string;
  /** `date-fns` format string used for the trigger label. */
  dateFormat?: string;
  /** Locale used by both `date-fns` formatting and `Calendar`. */
  locale?: Locale;
  /** Disables the trigger button. */
  disabled?: boolean;
  /** Additional class names applied to the trigger button. */
  className?: string;
  /** Alignment of the calendar popover relative to the trigger. */
  align?: React.ComponentProps<typeof PopoverContent>["align"];
  /** Accessible label for the trigger button when no external label is provided. */
  "aria-label"?: string;
  /** Associates descriptive helper text with the trigger button. */
  "aria-describedby"?: string;
  /** Marks the trigger button as invalid for form validation. */
  "aria-invalid"?: React.ComponentProps<typeof Button>["aria-invalid"];
  /** Closes the popover automatically after selecting a date. */
  closeOnSelect?: boolean;
  /** Extra props forwarded to the underlying `Calendar` component. */
  calendarProps?: DatePickerCalendarProps;
}

/**
 * Single-date picker composing `Popover`, `Button`, and `Calendar`.
 */
function DatePicker(props: DatePickerProps) {
  const {
    id,
    date,
    defaultDate,
    onDateChange,
    placeholder = "Pick a date",
    dateFormat = "PPP",
    locale,
    disabled = false,
    className,
    align = "start",
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    closeOnSelect = true,
    calendarProps,
  } = props;

  const isControlled =
    Object.prototype.hasOwnProperty.call(props, "date") &&
    (date !== undefined || defaultDate === undefined);

  const [open, setOpen] = React.useState(false);
  const [uncontrolledDate, setUncontrolledDate] = React.useState<Date | undefined>(defaultDate);
  const selectedDate = isControlled ? date : uncontrolledDate;

  const handleSelect = (nextDate: Date | undefined) => {
    if (!isControlled) {
      setUncontrolledDate(nextDate);
    }
    onDateChange?.(nextDate);
    if (closeOnSelect && nextDate) {
      setOpen(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            data-empty={!selectedDate}
            className={cn(
              "w-60 justify-start text-left font-normal data-[empty=true]:text-muted-foreground",
              className,
            )}
          />
        }
      >
        <CalendarIcon data-icon="inline-start" />
        {selectedDate ? format(selectedDate, dateFormat, { locale }) : <span>{placeholder}</span>}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align={align}>
        <Calendar
          captionLayout="label"
          defaultMonth={selectedDate}
          {...calendarProps}
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          locale={locale ?? calendarProps?.locale}
        />
      </PopoverContent>
    </Popover>
  );
}

export interface DateRangePickerProps {
  /** Associates the trigger button with an external `<Label htmlFor={id}>` or `<FieldLabel htmlFor={id}>`. */
  id?: string;
  /** Controlled selected date range. */
  range?: DateRange;
  /** Initial selected date range for uncontrolled usage. */
  defaultRange?: DateRange;
  /** Callback fired when the selected date range changes. */
  onRangeChange?: (range: DateRange | undefined) => void;
  /** Placeholder text displayed when no start date is selected. */
  placeholder?: string;
  /** `date-fns` format string used for each boundary of the selected range. */
  dateFormat?: string;
  /** Locale used by both `date-fns` formatting and `Calendar`. */
  locale?: Locale;
  /** Number of calendar months rendered side-by-side in the popover. */
  numberOfMonths?: number;
  /** Disables the trigger button. */
  disabled?: boolean;
  /** Additional class names applied to the trigger button. */
  className?: string;
  /** Alignment of the calendar popover relative to the trigger. */
  align?: React.ComponentProps<typeof PopoverContent>["align"];
  /** Accessible label for the trigger button when no external label is provided. */
  "aria-label"?: string;
  /** Associates descriptive helper text with the trigger button. */
  "aria-describedby"?: string;
  /** Marks the trigger button as invalid for form validation. */
  "aria-invalid"?: React.ComponentProps<typeof Button>["aria-invalid"];
  /** Extra props forwarded to the underlying `Calendar` component. */
  calendarProps?: DatePickerCalendarProps;
}

/**
 * Date-range picker composing `Popover`, `Button`, and multi-month `Calendar`.
 */
function DateRangePicker(props: DateRangePickerProps) {
  const {
    id,
    range,
    defaultRange,
    onRangeChange,
    placeholder = "Pick a date range",
    dateFormat = "LLL dd, y",
    locale,
    numberOfMonths = 2,
    disabled = false,
    className,
    align = "start",
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    calendarProps,
  } = props;

  const isControlled =
    Object.prototype.hasOwnProperty.call(props, "range") &&
    (range !== undefined || defaultRange === undefined);

  const [open, setOpen] = React.useState(false);
  const [uncontrolledRange, setUncontrolledRange] = React.useState<DateRange | undefined>(
    defaultRange,
  );
  const selectedRange = isControlled ? range : uncontrolledRange;

  const handleSelect = (nextRange: DateRange | undefined) => {
    if (!isControlled) {
      setUncontrolledRange(nextRange);
    }
    onRangeChange?.(nextRange);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            disabled={disabled}
            aria-label={ariaLabel}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            data-empty={!selectedRange?.from}
            className={cn(
              "w-72 justify-start text-left font-normal data-[empty=true]:text-muted-foreground",
              className,
            )}
          />
        }
      >
        <CalendarIcon data-icon="inline-start" />
        {selectedRange?.from ? (
          selectedRange.to ? (
            <>
              {format(selectedRange.from, dateFormat, { locale })} -{" "}
              {format(selectedRange.to, dateFormat, { locale })}
            </>
          ) : (
            format(selectedRange.from, dateFormat, { locale })
          )
        ) : (
          <span>{placeholder}</span>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align={align}>
        <Calendar
          captionLayout="label"
          defaultMonth={selectedRange?.from}
          numberOfMonths={numberOfMonths}
          {...calendarProps}
          mode="range"
          selected={selectedRange}
          onSelect={handleSelect}
          locale={locale ?? calendarProps?.locale}
        />
      </PopoverContent>
    </Popover>
  );
}

export { DatePicker, DateRangePicker };
