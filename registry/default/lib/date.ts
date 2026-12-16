import dayjs, { type Dayjs } from "dayjs";
import advancedFormat from "dayjs/plugin/advancedFormat.js";
import { isNumber, isString } from "@/lib/utils";
import customParseFormat from "dayjs/plugin/customParseFormat.js";
import isoWeek from "dayjs/plugin/isoWeek.js";
import localeData from "dayjs/plugin/localeData.js";
import localizedFormat from "dayjs/plugin/localizedFormat.js";
import quarterOfYear from "dayjs/plugin/quarterOfYear.js";
import weekOfYear from "dayjs/plugin/weekOfYear.js";
import weekYear from "dayjs/plugin/weekYear.js";

dayjs.extend(advancedFormat);

dayjs.extend(customParseFormat);

dayjs.extend(isoWeek);

dayjs.extend(localeData);

dayjs.extend(localizedFormat);

dayjs.extend(quarterOfYear);

dayjs.extend(weekOfYear);

dayjs.extend(weekYear);

export type ILocale = Exclude<Parameters<typeof dayjs.locale>[0], string | undefined>;

export { dayjs };

export type { Dayjs };

export type DateLike = Dayjs | Date | string | number;

export type LocaleInput = string | ILocale;

export type PickerSize = "sm" | "default" | "lg";

export type CalendarView = "date" | "week" | "month" | "year" | "quarter";

export type CalendarMode = "single" | "multiple" | "range";

export type CalendarCellType =
  | "normal"
  | "today"
  | "prev-month"
  | "next-month"
  | "week"
  | "month"
  | "year"
  | "quarter";

export type CalendarCellContext = {
  date: Date;
  dayjs: Dayjs;
  text: string | number;
  isCurrent: boolean;
  isSelected: boolean;
  disabled: boolean;
  inRange: boolean;
  start: boolean;
  end: boolean;
  type: CalendarCellType;
};

export type DateShortcut<T> = {
  text: string;
  value: T | (() => T);
};

export type TimeParts = {
  hour: number;
  minute: number;
  second: number;
};

export type LocaleMetadata = {
  locale: string;
  firstDayOfWeek: number;
  weekdaysMin: string[];
  monthsShort: string[];
  months: string[];
};

export type PanelStepUnit = "month" | "year" | "decade";

function hasLocaleRegistry(
  target: typeof dayjs,
): target is typeof dayjs & { Ls?: Record<string, ILocale> } {
  return "Ls" in target && typeof target.Ls === "object" && target.Ls !== null;
}

function getLocaleRegistry(): Record<string, ILocale> {
  return hasLocaleRegistry(dayjs) ? (dayjs.Ls ?? {}) : {};
}

/**
 * Resolves a locale name or `ILocale` preset without mutating the global `dayjs.locale()`.
 * Falls back safely to `"en"` when the requested locale is not registered.
 */
export function resolveLocale(locale?: LocaleInput): string {
  if (!locale) {
    return "en";
  }

  if (!isString(locale)) {
    const name = locale.name?.trim();

    if (name) {
      dayjs.locale(locale, undefined, true);

      return name;
    }

    return "en";
  }

  const trimmed = locale.trim();

  if (!trimmed) {
    return "en";
  }

  const registry = getLocaleRegistry();

  if (registry[trimmed]) {
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  const normalized = lower.replace(/_/g, "-");
  const keys = Object.keys(registry);

  const exactInsensitive = keys.find(
    (key) => key.toLowerCase() === lower || key.toLowerCase() === normalized,
  );

  if (exactInsensitive) {
    return exactInsensitive;
  }

  return "en";
}

/**
 * Extracts locale calendar metadata with `weekdaysMin` rotated so index 0 matches `firstDayOfWeek`.
 */
export function getLocaleMetadata(locale?: LocaleInput): LocaleMetadata {
  const resolved = resolveLocale(locale);
  const ld = dayjs().locale(resolved).localeData();
  const firstDayOfWeek = ld.firstDayOfWeek();
  const rawWeekdaysMin = ld.weekdaysMin();

  const weekdaysMin = [
    ...rawWeekdaysMin.slice(firstDayOfWeek),
    ...rawWeekdaysMin.slice(0, firstDayOfWeek),
  ];

  return {
    locale: resolved,
    firstDayOfWeek,
    weekdaysMin,
    monthsShort: ld.monthsShort(),
    months: ld.months(),
  };
}

/**
 * Parses time components from `"HH:mm:ss"`, `"HH:mm"`, `Dayjs`, `Date`, or timestamp numbers.
 */
export function parseTimeParts(time?: DateLike | null): TimeParts | null {
  if (time === undefined || time === null) {
    return null;
  }

  if (isString(time)) {
    const trimmed = time.trim();

    if (!trimmed) {
      return null;
    }

    const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);

    if (match) {
      const hour = Number(match[1]);
      const minute = Number(match[2]);
      const second = match[3] !== undefined ? Number(match[3]) : 0;

      if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59 && second >= 0 && second <= 59) {
        return { hour, minute, second };
      }

      return null;
    }

    const parsed = dayjs(trimmed);

    if (parsed.isValid()) {
      return {
        hour: parsed.hour(),
        minute: parsed.minute(),
        second: parsed.second(),
      };
    }

    return null;
  }

  if (dayjs.isDayjs(time)) {
    if (!time.isValid()) {
      return null;
    }

    return {
      hour: time.hour(),
      minute: time.minute(),
      second: time.second(),
    };
  }

  if (time instanceof Date || isNumber(time)) {
    const parsed = dayjs(time);

    if (!parsed.isValid()) {
      return null;
    }

    return {
      hour: parsed.hour(),
      minute: parsed.minute(),
      second: parsed.second(),
    };
  }

  return null;
}

/**
 * Applies `defaultTime` hour/minute/second onto `date` with millisecond reset to 0.
 */
export function applyDefaultTime(date: Dayjs, defaultTime?: DateLike | null): Dayjs {
  const parts = parseTimeParts(defaultTime);

  if (!parts) {
    return date;
  }

  return date.hour(parts.hour).minute(parts.minute).second(parts.second).millisecond(0);
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripFormatLiterals(format: string): string {
  return format.replace(/\[[^\]]*\]/g, "");
}

function tokenizeFormat(format: string): Array<{ kind: "literal" | "token"; value: string }> {
  const tokens: Array<{ kind: "literal" | "token"; value: string }> = [];
  let i = 0;

  while (i < format.length) {
    if (format[i] === "[") {
      const end = format.indexOf("]", i + 1);

      if (end !== -1) {
        tokens.push({ kind: "literal", value: format.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    const rest = format.slice(i);
    const tokenMatch = /^(YYYY|YY|GGGG|gggg|WW|W|ww|w|Qo|Q)/.exec(rest);

    if (tokenMatch && tokenMatch[1]) {
      tokens.push({ kind: "token", value: tokenMatch[1] });
      i += tokenMatch[1].length;
      continue;
    }

    tokens.push({ kind: "literal", value: format[i] ?? "" });
    i += 1;
  }

  return tokens;
}

function parseQuarterWithFormat(raw: string, format: string, resolvedLocale: string): Dayjs | null {
  const pieces = tokenizeFormat(format);
  let pattern = "^";
  const captures: Array<"year" | "year2" | "quarter"> = [];

  for (const piece of pieces) {
    if (piece.kind === "literal") {
      pattern += escapeRegex(piece.value);
      continue;
    }

    if (piece.value === "YYYY") {
      pattern += "(\\d{4})";
      captures.push("year");
    } else if (piece.value === "YY") {
      pattern += "(\\d{2})";
      captures.push("year2");
    } else if (piece.value === "Qo") {
      pattern += "([1-4])(?:st|nd|rd|th)?";
      captures.push("quarter");
    } else if (piece.value === "Q") {
      pattern += "([1-4])";
      captures.push("quarter");
    } else {
      return null;
    }
  }

  pattern += "$";

  const match = new RegExp(pattern, "i").exec(raw);

  if (!match) {
    return null;
  }

  let year: number | null = null;
  let quarter: number | null = null;
  captures.forEach((kind, idx) => {
    const val = Number(match[idx + 1]);

    if (kind === "year") {
      year = val;
    } else if (kind === "year2") {
      year = val >= 70 ? 1900 + val : 2000 + val;
    } else if (kind === "quarter") {
      quarter = val;
    }
  });

  if (year === null || quarter === null || quarter < 1 || quarter > 4) {
    return null;
  }

  return dayjs()
    .locale(resolvedLocale)
    .year(year)
    .month((quarter - 1) * 3)
    .startOf("month")
    .startOf("day");
}

function buildDateFromWeekYear(
  weekYearValue: number,
  weekValue: number,
  isIso: boolean,
  resolvedLocale: string,
): Dayjs | null {
  if (weekValue < 1 || weekValue > 53) {
    return null;
  }

  if (isIso) {
    const w1Start = dayjs()
      .locale(resolvedLocale)
      .year(weekYearValue)
      .month(0)
      .date(4)
      .startOf("isoWeek")
      .startOf("day");

    return w1Start
      .add(weekValue - 1, "week")
      .startOf("day")
      .locale(resolvedLocale);
  }

  let probe = dayjs().locale(resolvedLocale).year(weekYearValue).month(0).date(1).startOf("day");

  for (let i = 0; i < 4; i += 1) {
    const probeWeekYear = probe.weekYear();
    const probeWeek = probe.week();

    if (probeWeekYear === weekYearValue && probeWeek === 1) {
      break;
    }

    if (probeWeekYear < weekYearValue || (probeWeekYear === weekYearValue && probeWeek > 1)) {
      probe = probe.add(1, "week");
    } else {
      probe = probe.subtract(1, "week");
    }
  }

  const [w1Start] = getWeekRange(probe, resolvedLocale);

  return w1Start
    .add(weekValue - 1, "week")
    .startOf("day")
    .locale(resolvedLocale);
}

function parseWeekWithFormat(raw: string, format: string, resolvedLocale: string): Dayjs | null {
  const pieces = tokenizeFormat(format);
  let pattern = "^";
  const captures: Array<"year" | "week"> = [];
  let isIso = false;

  for (const piece of pieces) {
    if (piece.kind === "literal") {
      pattern += escapeRegex(piece.value);
      continue;
    }

    if (piece.value === "GGGG") {
      isIso = true;
      pattern += "(\\d{4})";
      captures.push("year");
    } else if (piece.value === "gggg" || piece.value === "YYYY") {
      pattern += "(\\d{4})";
      captures.push("year");
    } else if (piece.value === "WW" || piece.value === "W") {
      isIso = true;
      pattern += "(\\d{1,2})";
      captures.push("week");
    } else if (piece.value === "ww" || piece.value === "w") {
      pattern += "(\\d{1,2})";
      captures.push("week");
    } else {
      return null;
    }
  }

  pattern += "$";

  const match = new RegExp(pattern, "i").exec(raw);

  if (!match) {
    return null;
  }

  let year: number | null = null;
  let week: number | null = null;
  captures.forEach((kind, idx) => {
    const val = Number(match[idx + 1]);

    if (kind === "year") {
      year = val;
    } else if (kind === "week") {
      week = val;
    }
  });

  if (year === null || week === null) {
    return null;
  }

  return buildDateFromWeekYear(year, week, isIso, resolvedLocale);
}

/**
 * Parses `DateLike` values including timestamps (`"x"` / `"X"`), explicit quarter strings (`Q`),
 * week-year strings (`gggg`/`GGGG` + `w`/`ww`/`W`/`WW`), and `customParseFormat` strings.
 */
export function parseDateValue(
  value: DateLike | null | undefined,
  options?: { valueFormat?: string; locale?: LocaleInput; type?: string },
): Dayjs | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const resolvedLocale = resolveLocale(options?.locale);
  const fmt = options?.valueFormat;

  if (dayjs.isDayjs(value)) {
    return value.isValid() ? value.locale(resolvedLocale) : null;
  }

  if (value instanceof Date) {
    const d = dayjs(value);

    return d.isValid() ? d.locale(resolvedLocale) : null;
  }

  if (isNumber(value)) {
    if (!Number.isFinite(value)) {
      return null;
    }

    const d = fmt === "X" ? dayjs.unix(value) : dayjs(value);

    return d.isValid() ? d.locale(resolvedLocale) : null;
  }

  if (isString(value)) {
    const raw = value.trim();

    if (!raw) {
      return null;
    }

    if (fmt === "x") {
      if (/^-?\d+$/.test(raw)) {
        const d = dayjs(Number(raw));

        return d.isValid() ? d.locale(resolvedLocale) : null;
      }

      return null;
    }

    if (fmt === "X") {
      if (/^-?\d+(\.\d+)?$/.test(raw)) {
        const d = dayjs.unix(Number(raw));

        return d.isValid() ? d.locale(resolvedLocale) : null;
      }

      return null;
    }

    if (fmt) {
      const stripped = stripFormatLiterals(fmt);

      if (stripped.includes("Q")) {
        const parsedQuarter = parseQuarterWithFormat(raw, fmt, resolvedLocale);

        if (parsedQuarter) {
          return parsedQuarter;
        }
      }

      if (/(?:gggg|GGGG)/.test(stripped) || /(?:ww|w|WW|W)/.test(stripped)) {
        const parsedWeek = parseWeekWithFormat(raw, fmt, resolvedLocale);

        if (parsedWeek) {
          return parsedWeek;
        }
      }

      const strict = dayjs(raw, fmt, resolvedLocale, true);

      if (strict.isValid()) {
        return strict.locale(resolvedLocale);
      }

      const loose = dayjs(raw, fmt, resolvedLocale, false);

      if (loose.isValid()) {
        return loose.locale(resolvedLocale);
      }
    }

    const quarterMatch = /^(\d{4})\s*[-/ ]?\s*Q([1-4])$/i.exec(raw);

    if (quarterMatch) {
      const year = Number(quarterMatch[1]);
      const quarter = Number(quarterMatch[2]);

      return dayjs()
        .locale(resolvedLocale)
        .year(year)
        .month((quarter - 1) * 3)
        .startOf("month")
        .startOf("day");
    }

    const weekMatch = /^(\d{4})\s*-\s*W(\d{1,2})$/i.exec(raw);

    if (weekMatch) {
      const year = Number(weekMatch[1]);
      const week = Number(weekMatch[2]);
      const parsedWeek = buildDateFromWeekYear(year, week, false, resolvedLocale);

      if (parsedWeek) {
        return parsedWeek;
      }
    }

    const fallback = dayjs(raw);

    return fallback.isValid() ? fallback.locale(resolvedLocale) : null;
  }

  return null;
}

/**
 * Formats a `Dayjs` instance in the target locale without mutating the global locale.
 */
export function formatDateValue(date: Dayjs, format: string, locale?: LocaleInput): string {
  const resolved = resolveLocale(locale);

  return date.locale(resolved).format(format);
}

/**
 * Serializes a `Dayjs` output to `string` when `valueFormat` is given, otherwise returns `Dayjs`.
 */
export function serializeDateOutput(
  date: Dayjs,
  valueFormat?: string,
  locale?: LocaleInput,
): Dayjs | string {
  const resolved = resolveLocale(locale);
  const localized = date.locale(resolved);

  if (!valueFormat) {
    return localized;
  }

  return localized.format(valueFormat);
}

/**
 * Returns the default display format for each Element Plus–aligned picker type.
 */
export function getDefaultDisplayFormat(type: string): string {
  switch (type) {
    case "week":
      return "gggg-[W]ww";
    case "month":
    case "months":
    case "monthrange":
      return "YYYY-MM";
    case "year":
    case "years":
    case "yearrange":
      return "YYYY";
    case "quarter":
    case "quarters":
    case "quarterrange":
      return "YYYY-[Q]Q";
    case "datetime":
    case "datetimerange":
      return "YYYY-MM-DD HH:mm:ss";
    case "date":
    case "dates":
    case "daterange":
    default:
      return "YYYY-MM-DD";
  }
}

/**
 * Normalizes a `Dayjs` date to local midnight (`startOf("day")`).
 */
export function normalizeDay(date: Dayjs): Dayjs {
  return date.startOf("day");
}

/**
 * Returns `[weekStart, weekEnd]` respecting the resolved locale's `firstDayOfWeek`.
 */
export function getWeekRange(date: Dayjs, locale?: LocaleInput): [Dayjs, Dayjs] {
  const { firstDayOfWeek, locale: resolved } = getLocaleMetadata(locale);
  const normalized = normalizeDay(date).locale(resolved);
  const diff = (normalized.day() - firstDayOfWeek + 7) % 7;
  const start = normalized.subtract(diff, "day").startOf("day");
  const end = start.add(6, "day").startOf("day");

  return [start, end];
}

/**
 * Evaluates whether an entire period (`date`, `week`, `month`, `quarter`, `year`) is disabled.
 * For `month`/`quarter`/`year`, returns `true` only when every day in that period is disabled.
 */
export function isPeriodDisabled(
  date: Dayjs,
  view: CalendarView,
  disabledDate?: (d: Dayjs) => boolean,
  locale?: LocaleInput,
): boolean {
  if (!disabledDate) {
    return false;
  }

  if (view === "date") {
    return disabledDate(normalizeDay(date));
  }

  if (view === "week") {
    const [start] = getWeekRange(date, locale);

    for (let i = 0; i < 7; i += 1) {
      if (!disabledDate(start.add(i, "day").startOf("day"))) {
        return false;
      }
    }

    return true;
  }

  if (view === "month") {
    const start = date.startOf("month").startOf("day");
    const totalDays = start.daysInMonth();

    for (let i = 0; i < totalDays; i += 1) {
      if (!disabledDate(start.add(i, "day").startOf("day"))) {
        return false;
      }
    }

    return true;
  }

  if (view === "quarter") {
    const start = date.startOf("quarter").startOf("day");
    const end = date.endOf("quarter").startOf("day");
    let current = start;

    while (!current.isAfter(end, "day")) {
      if (!disabledDate(current)) {
        return false;
      }

      current = current.add(1, "day").startOf("day");
    }

    return true;
  }

  const yearStart = date.startOf("year").startOf("day");
  const yearEnd = date.endOf("year").startOf("day");
  let current = yearStart;

  while (!current.isAfter(yearEnd, "day")) {
    if (!disabledDate(current)) {
      return false;
    }

    current = current.add(1, "day").startOf("day");
  }

  return true;
}

/**
 * Builds a deterministic 6x7 (42-day) grid aligned to the locale's `firstDayOfWeek`.
 */
export function getMonthDaysGrid(monthDate: Dayjs, locale?: LocaleInput): Dayjs[] {
  const { firstDayOfWeek, locale: resolved } = getLocaleMetadata(locale);
  const monthStart = monthDate.locale(resolved).startOf("month").startOf("day");
  const diff = (monthStart.day() - firstDayOfWeek + 7) % 7;
  const gridStart = monthStart.subtract(diff, "day").startOf("day");

  return Array.from({ length: 42 }, (_, idx) =>
    gridStart.add(idx, "day").startOf("day").locale(resolved),
  );
}

/**
 * Builds the 12-month grid for a given year.
 */
export function getMonthsGrid(yearDate: Dayjs, locale?: LocaleInput): Dayjs[] {
  const resolved = resolveLocale(locale);
  const yearStart = yearDate.locale(resolved).startOf("year").startOf("day");

  return Array.from({ length: 12 }, (_, idx) =>
    yearStart.month(idx).startOf("month").startOf("day").locale(resolved),
  );
}

/**
 * Builds the 4-quarter grid (Q1-Q4) for a given year.
 */
export function getQuartersGrid(yearDate: Dayjs): Dayjs[] {
  const yearStart = yearDate.startOf("year").startOf("day");

  return Array.from({ length: 4 }, (_, idx) =>
    yearStart
      .month(idx * 3)
      .startOf("month")
      .startOf("day"),
  );
}

/**
 * Builds the 10-year decade grid (`Math.floor(year / 10) * 10` .. `+9`).
 */
export function getDecadeYearsGrid(yearDate: Dayjs): Dayjs[] {
  const startYear = Math.floor(yearDate.year() / 10) * 10;

  return Array.from({ length: 10 }, (_, idx) =>
    yearDate
      .year(startYear + idx)
      .startOf("year")
      .startOf("day"),
  );
}

/**
 * Returns the panel navigation step granularity for a calendar view.
 */
export function getPanelStepUnit(view: CalendarView): PanelStepUnit {
  if (view === "year") {
    return "decade";
  }

  if (view === "month" || view === "quarter") {
    return "year";
  }

  return "month";
}

/**
 * Advances or rewinds a panel date by `delta` steps in the view's granularity.
 */
export function addPanelStep(date: Dayjs, view: CalendarView, delta: number): Dayjs {
  const unit = getPanelStepUnit(view);

  if (unit === "decade") {
    return date.add(delta * 10, "year").startOf("year");
  }

  if (unit === "year") {
    return date.add(delta, "year").startOf("year");
  }

  return date.add(delta, "month").startOf("month");
}

/**
 * Compares two panel dates at the view's period granularity (month, year, or decade).
 * Returns `< 0` when `a < b`, `0` when equal, `> 0` when `a > b`.
 */
export function comparePanelPeriod(a: Dayjs, b: Dayjs, view: CalendarView): number {
  const unit = getPanelStepUnit(view);

  if (unit === "decade") {
    return Math.floor(a.year() / 10) - Math.floor(b.year() / 10);
  }

  if (unit === "year") {
    return a.year() - b.year();
  }

  return a.year() * 12 + a.month() - (b.year() * 12 + b.month());
}
