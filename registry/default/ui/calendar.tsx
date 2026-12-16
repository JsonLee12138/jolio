"use client";

import * as React from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  addPanelStep,
  comparePanelPeriod,
  dayjs,
  getDecadeYearsGrid,
  getLocaleMetadata,
  getMonthDaysGrid,
  getMonthsGrid,
  getQuartersGrid,
  getWeekRange,
  isPeriodDisabled,
  normalizeDay,
  parseDateValue,
  resolveLocale,
  type CalendarCellContext,
  type CalendarCellType,
  type CalendarMode,
  type CalendarView,
  type DateLike,
  type Dayjs,
  type LocaleInput,
} from "@/lib/date";
import { cn } from "@/lib/utils";

export type CalendarSelectedValue = Dayjs | Dayjs[] | [Dayjs | null, Dayjs | null] | null;

interface CalendarSelectionState {
  isSelected: boolean;
  inRange: boolean;
  start: boolean;
  end: boolean;
}

export interface CalendarProps {
  /** Calendar granularity view. */
  view?: CalendarView;
  /** Selection mode. */
  mode?: CalendarMode;
  /** Controlled selected value matching `mode`. */
  selected?: CalendarSelectedValue;
  /** Callback invoked when the user selects or toggles a cell. */
  onSelect?(
    this: void,
    value: Dayjs | Dayjs[] | [Dayjs | null, Dayjs | null] | null | undefined,
  ): void;
  /** Initial panel anchor date for uncontrolled panel navigation. */
  defaultMonth?: DateLike;
  /** Controlled panel anchor date. */
  month?: DateLike;
  /** Callback invoked when the primary panel anchor date changes. */
  onMonthChange?: (date: Dayjs) => void;
  /** Number of panels displayed side by side (ignored when `singlePanel` is true). */
  numberOfMonths?: 1 | 2;
  /** Forces single-panel rendering even when `numberOfMonths={2}` or in range pickers. */
  singlePanel?: boolean;
  /** Allows left and right panels to navigate independently while staying ordered (`left < right`). */
  unlinkPanels?: boolean;
  /** Shows leading/trailing days from adjacent months in `date`/`week` views. */
  showOutsideDays?: boolean;
  /** Predicate returning true when a given day should be disabled. */
  disabledDate?: (date: Dayjs) => boolean;
  /** Custom cell content renderer. */
  renderCell?: (cell: CalendarCellContext) => React.ReactNode;
  /** Custom CSS class callback per cell date. */
  cellClassName?: (date: Dayjs) => string | undefined;
  /** Locale code (e.g. `"en"`, `"zh-cn"`) or `ILocale` object. */
  locale?: LocaleInput;
  /** Custom icon for previous month navigation. */
  prevMonthIcon?: React.ReactNode;
  /** Custom icon for next month navigation. */
  nextMonthIcon?: React.ReactNode;
  /** Custom icon for previous year/decade navigation. */
  prevYearIcon?: React.ReactNode;
  /** Custom icon for next year/decade navigation. */
  nextYearIcon?: React.ReactNode;
  /** Controlled hovered date for range preview synchronization. */
  hoveredDate?: Dayjs | null;
  /** Callback invoked when the hovered date changes. */
  onHoverDate?: (date: Dayjs | null) => void;
  /** Callback invoked when panel anchor date or drill-up view changes. */
  onPanelChange?: (date: Dayjs, view: CalendarView) => void;
  /** Additional root container class names. */
  className?: string;
}

function getInitialAnchorFromSelected(
  selected: CalendarSelectedValue | undefined,
  locale: string,
): Dayjs | null {
  if (!selected) {
    return null;
  }

  if (dayjs.isDayjs(selected)) {
    return selected.isValid() ? selected.locale(locale) : null;
  }

  if (Array.isArray(selected)) {
    for (const item of selected) {
      if (item && dayjs.isDayjs(item) && item.isValid()) {
        return item.locale(locale);
      }
    }
  }

  return null;
}

function normalizeAnchorForView(date: Dayjs, view: CalendarView, locale: string): Dayjs {
  const localized = date.locale(locale);

  if (view === "date" || view === "week") {
    return localized.startOf("month").startOf("day");
  }

  return localized.startOf("year").startOf("day");
}

function canonicalizeCell(date: Dayjs, view: CalendarView, locale: string): Dayjs {
  const localized = date.locale(locale);

  switch (view) {
    case "week":
      return getWeekRange(localized, locale)[0];
    case "month":
      return localized.startOf("month").startOf("day");
    case "quarter":
      return localized.startOf("quarter").startOf("day");
    case "year":
      return localized.startOf("year").startOf("day");
    case "date":
    default:
      return normalizeDay(localized);
  }
}

function isSameCell(a: Dayjs, b: Dayjs, view: CalendarView, locale: string): boolean {
  switch (view) {
    case "week": {
      const [aStart] = getWeekRange(a, locale);
      const [bStart] = getWeekRange(b, locale);

      return aStart.isSame(bStart, "day");
    }

    case "month":
      return a.year() === b.year() && a.month() === b.month();
    case "quarter":
      return a.year() === b.year() && a.quarter() === b.quarter();
    case "year":
      return a.year() === b.year();
    case "date":
    default:
      return a.isSame(b, "day");
  }
}

function compareCell(a: Dayjs, b: Dayjs, view: CalendarView, locale: string): number {
  switch (view) {
    case "week": {
      const [aStart] = getWeekRange(a, locale);
      const [bStart] = getWeekRange(b, locale);

      return aStart.valueOf() - bStart.valueOf();
    }

    case "month":
      return a.year() * 12 + a.month() - (b.year() * 12 + b.month());
    case "quarter":
      return a.year() * 4 + a.quarter() - (b.year() * 4 + b.quarter());
    case "year":
      return a.year() - b.year();
    case "date":
    default:
      return normalizeDay(a).valueOf() - normalizeDay(b).valueOf();
  }
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];

  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }

  return rows;
}

/**
 * Pure-`dayjs` calendar supporting `date`, `week`, `month`, `year`, and `quarter` views
 * across `single`, `multiple`, and `range` selection modes with accessible ARIA grid markup.
 */
function Calendar({
  view = "date",
  mode = "single",
  selected,
  onSelect,
  defaultMonth,
  month,
  onMonthChange,
  numberOfMonths = 1,
  singlePanel = false,
  unlinkPanels = false,
  showOutsideDays = true,
  disabledDate,
  renderCell,
  cellClassName,
  locale,
  prevMonthIcon,
  nextMonthIcon,
  prevYearIcon,
  nextYearIcon,
  hoveredDate,
  onHoverDate,
  onPanelChange,
  className,
}: CalendarProps) {
  const resolvedLocale = resolveLocale(locale);
  const localeMeta = React.useMemo(() => getLocaleMetadata(resolvedLocale), [resolvedLocale]);
  const panelCount: 1 | 2 = singlePanel ? 1 : numberOfMonths === 2 ? 2 : 1;

  const [drillView, setDrillView] = React.useState<CalendarView | null>(null);
  React.useEffect(() => {
    setDrillView(null);
  }, [view, panelCount]);

  const activeView: CalendarView = panelCount === 1 && drillView ? drillView : view;

  const controlledMonth = React.useMemo(
    () => (month !== undefined ? parseDateValue(month, { locale: resolvedLocale }) : null),
    [month, resolvedLocale],
  );

  const [uncontrolledLeft, setUncontrolledLeft] = React.useState<Dayjs>(() => {
    const initial =
      parseDateValue(defaultMonth, { locale: resolvedLocale }) ??
      getInitialAnchorFromSelected(selected, resolvedLocale) ??
      dayjs().locale(resolvedLocale);

    return normalizeAnchorForView(initial, view, resolvedLocale);
  });

  const leftPanel = React.useMemo(() => {
    const base = controlledMonth ?? uncontrolledLeft;

    return normalizeAnchorForView(base, activeView, resolvedLocale);
  }, [controlledMonth, uncontrolledLeft, activeView, resolvedLocale]);

  const [unlinkedRight, setUnlinkedRight] = React.useState<Dayjs>(() => {
    if (
      unlinkPanels &&
      Array.isArray(selected) &&
      selected.length === 2 &&
      selected[0] &&
      selected[1] &&
      dayjs.isDayjs(selected[0]) &&
      dayjs.isDayjs(selected[1]) &&
      comparePanelPeriod(selected[0], selected[1], view) < 0
    ) {
      return normalizeAnchorForView(selected[1], view, resolvedLocale);
    }

    return addPanelStep(
      normalizeAnchorForView(
        parseDateValue(defaultMonth, { locale: resolvedLocale }) ??
          getInitialAnchorFromSelected(selected, resolvedLocale) ??
          dayjs().locale(resolvedLocale),
        view,
        resolvedLocale,
      ),
      view,
      1,
    );
  });

  const rightPanel = React.useMemo(() => {
    if (!unlinkPanels) {
      return addPanelStep(leftPanel, activeView, 1);
    }

    const normalizedRight = normalizeAnchorForView(unlinkedRight, activeView, resolvedLocale);

    if (comparePanelPeriod(leftPanel, normalizedRight, activeView) >= 0) {
      return addPanelStep(leftPanel, activeView, 1);
    }

    return normalizedRight;
  }, [unlinkPanels, leftPanel, unlinkedRight, activeView, resolvedLocale]);

  const [internalHovered, setInternalHovered] = React.useState<Dayjs | null>(null);
  const effectiveHovered = hoveredDate !== undefined ? hoveredDate : internalHovered;

  const updateHovered = (next: Dayjs | null) => {
    if (hoveredDate === undefined) {
      setInternalHovered(next);
    }

    onHoverDate?.(next);
  };

  const setLeftPanel = (next: Dayjs) => {
    const normalized = normalizeAnchorForView(next, activeView, resolvedLocale);

    if (controlledMonth === null) {
      setUncontrolledLeft(normalized);
    }

    onMonthChange?.(normalized);
    onPanelChange?.(normalized, activeView);

    if (unlinkPanels && comparePanelPeriod(normalized, unlinkedRight, activeView) >= 0) {
      setUnlinkedRight(addPanelStep(normalized, activeView, 1));
    }
  };

  const setRightPanel = (next: Dayjs) => {
    const normalized = normalizeAnchorForView(next, activeView, resolvedLocale);

    if (!unlinkPanels) {
      const shiftedLeft = addPanelStep(normalized, activeView, -1);
      setLeftPanel(shiftedLeft);

      return;
    }

    if (comparePanelPeriod(leftPanel, normalized, activeView) < 0) {
      setUnlinkedRight(normalized);
    }
  };

  const shiftLeftByYear = (deltaYears: number) => {
    const step = activeView === "year" ? deltaYears * 10 : deltaYears;

    const candidate = normalizeAnchorForView(
      leftPanel.add(step, "year"),
      activeView,
      resolvedLocale,
    );

    if (
      unlinkPanels &&
      panelCount === 2 &&
      deltaYears > 0 &&
      comparePanelPeriod(candidate, rightPanel, activeView) >= 0
    ) {
      return;
    }

    setLeftPanel(candidate);
  };

  const shiftRightByYear = (deltaYears: number) => {
    const step = activeView === "year" ? deltaYears * 10 : deltaYears;

    const candidate = normalizeAnchorForView(
      rightPanel.add(step, "year"),
      activeView,
      resolvedLocale,
    );

    if (unlinkPanels) {
      if (comparePanelPeriod(leftPanel, candidate, activeView) >= 0) {
        return;
      }

      setUnlinkedRight(candidate);

      return;
    }

    setLeftPanel(addPanelStep(candidate, activeView, -1));
  };

  const handleCellClick = (cellDate: Dayjs) => {
    const isDrilling = panelCount === 1 && drillView !== null;

    if (isDrilling) {
      if (drillView === "year") {
        const nextAnchor = normalizeAnchorForView(
          leftPanel.year(cellDate.year()),
          view,
          resolvedLocale,
        );

        if (controlledMonth === null) {
          setUncontrolledLeft(nextAnchor);
        }

        onMonthChange?.(nextAnchor);

        if (view === "date") {
          setDrillView("month");
          onPanelChange?.(nextAnchor, "month");
        } else {
          setDrillView(null);
          onPanelChange?.(nextAnchor, view);
        }

        return;
      }

      if (drillView === "month") {
        const nextAnchor = normalizeAnchorForView(cellDate, view, resolvedLocale);

        if (controlledMonth === null) {
          setUncontrolledLeft(nextAnchor);
        }

        onMonthChange?.(nextAnchor);
        setDrillView(null);
        onPanelChange?.(nextAnchor, view);

        return;
      }
    }

    const canonical = canonicalizeCell(cellDate, activeView, resolvedLocale);

    if (mode === "multiple") {
      const selectedItems: ReadonlyArray<Dayjs | null> = Array.isArray(selected) ? selected : [];

      const currentList: Dayjs[] = selectedItems.filter((item): item is Dayjs =>
        dayjs.isDayjs(item),
      );

      const exists = currentList.some((item) =>
        isSameCell(item, canonical, activeView, resolvedLocale),
      );

      const nextList = exists
        ? currentList.filter((item) => !isSameCell(item, canonical, activeView, resolvedLocale))
        : [...currentList, canonical];

      onSelect?.(nextList);

      return;
    }

    if (mode === "range") {
      const [start, end] =
        Array.isArray(selected) && selected.length === 2
          ? [selected[0] ?? null, selected[1] ?? null]
          : [null, null];

      if (!start || (start && end)) {
        onSelect?.([canonical, null]);

        return;
      }

      if (compareCell(canonical, start, activeView, resolvedLocale) < 0) {
        onSelect?.([canonical, start]);
      } else {
        onSelect?.([start, canonical]);
      }

      updateHovered(null);

      return;
    }

    onSelect?.(canonical);
  };

  const today = React.useMemo(() => normalizeDay(dayjs().locale(resolvedLocale)), [resolvedLocale]);

  const evaluateSelectionState = (
    cellDate: Dayjs,
    cellView: CalendarView,
  ): CalendarSelectionState => {
    if (panelCount === 1 && drillView !== null) {
      const isCurrentPanelUnit = isSameCell(cellDate, leftPanel, cellView, resolvedLocale);

      return {
        isSelected: isCurrentPanelUnit,
        inRange: false,
        start: false,
        end: false,
      };
    }

    if (mode === "multiple") {
      const selectedItems: ReadonlyArray<Dayjs | null> = Array.isArray(selected) ? selected : [];
      const list: Dayjs[] = selectedItems.filter((item): item is Dayjs => dayjs.isDayjs(item));

      const matched = list.some((item) => isSameCell(item, cellDate, cellView, resolvedLocale));

      return { isSelected: matched, inRange: false, start: false, end: false };
    }

    if (mode === "range") {
      const [startVal, endVal] =
        Array.isArray(selected) && selected.length === 2
          ? [selected[0] ?? null, selected[1] ?? null]
          : [null, null];

      if (startVal && endVal) {
        const isStart = isSameCell(cellDate, startVal, cellView, resolvedLocale);
        const isEnd = isSameCell(cellDate, endVal, cellView, resolvedLocale);

        const withinRange =
          compareCell(cellDate, startVal, cellView, resolvedLocale) >= 0 &&
          compareCell(cellDate, endVal, cellView, resolvedLocale) <= 0;

        return {
          isSelected: isStart || isEnd,
          inRange: withinRange,
          start: isStart,
          end: isEnd,
        };
      }

      if (startVal && !endVal) {
        const isStartSelected = isSameCell(cellDate, startVal, cellView, resolvedLocale);

        if (effectiveHovered) {
          const hoveredCanonical = canonicalizeCell(effectiveHovered, cellView, resolvedLocale);
          const startCanonical = canonicalizeCell(startVal, cellView, resolvedLocale);

          const [previewStart, previewEnd] =
            compareCell(hoveredCanonical, startCanonical, cellView, resolvedLocale) < 0
              ? [hoveredCanonical, startCanonical]
              : [startCanonical, hoveredCanonical];

          const isPreviewStart = isSameCell(cellDate, previewStart, cellView, resolvedLocale);
          const isPreviewEnd = isSameCell(cellDate, previewEnd, cellView, resolvedLocale);

          const inPreviewRange =
            compareCell(cellDate, previewStart, cellView, resolvedLocale) >= 0 &&
            compareCell(cellDate, previewEnd, cellView, resolvedLocale) <= 0;

          return {
            isSelected: isStartSelected,
            inRange: inPreviewRange,
            start: isPreviewStart,
            end: isPreviewEnd,
          };
        }

        return {
          isSelected: isStartSelected,
          inRange: false,
          start: isStartSelected,
          end: isStartSelected,
        };
      }

      return { isSelected: false, inRange: false, start: false, end: false };
    }

    // single mode
    const singleVal = selected && dayjs.isDayjs(selected) ? selected : null;

    if (!singleVal) {
      return { isSelected: false, inRange: false, start: false, end: false };
    }

    if (cellView === "week") {
      const [weekStart, weekEnd] = getWeekRange(singleVal, resolvedLocale);
      const dayNorm = normalizeDay(cellDate);
      const inWeek = !dayNorm.isBefore(weekStart, "day") && !dayNorm.isAfter(weekEnd, "day");

      return {
        isSelected: inWeek,
        inRange: inWeek,
        start: dayNorm.isSame(weekStart, "day"),
        end: dayNorm.isSame(weekEnd, "day"),
      };
    }

    const isSelected = isSameCell(cellDate, singleVal, cellView, resolvedLocale);

    return { isSelected, inRange: false, start: false, end: false };
  };

  const renderPanel = (panelIndex: 0 | 1, panelDate: Dayjs) => {
    const isLeft = panelIndex === 0;
    const isRight = panelIndex === 1;
    const showMonthNav = activeView === "date" || activeView === "week";

    const showPrevNav = panelCount === 1 || isLeft || unlinkPanels;
    const showNextNav = panelCount === 1 || isRight || unlinkPanels;

    const prevMonthDisabled =
      unlinkPanels &&
      panelCount === 2 &&
      isRight &&
      comparePanelPeriod(leftPanel, addPanelStep(rightPanel, activeView, -1), activeView) >= 0;

    const nextMonthDisabled =
      unlinkPanels &&
      panelCount === 2 &&
      isLeft &&
      comparePanelPeriod(addPanelStep(leftPanel, activeView, 1), rightPanel, activeView) >= 0;

    const prevYearDisabled =
      unlinkPanels &&
      panelCount === 2 &&
      isRight &&
      comparePanelPeriod(
        leftPanel,
        normalizeAnchorForView(
          rightPanel.subtract(activeView === "year" ? 10 : 1, "year"),
          activeView,
          resolvedLocale,
        ),
        activeView,
      ) >= 0;

    const nextYearDisabled =
      unlinkPanels &&
      panelCount === 2 &&
      isLeft &&
      comparePanelPeriod(
        normalizeAnchorForView(
          leftPanel.add(activeView === "year" ? 10 : 1, "year"),
          activeView,
          resolvedLocale,
        ),
        rightPanel,
        activeView,
      ) >= 0;

    const handlePrevYear = () => {
      if (isLeft) {
        shiftLeftByYear(-1);
      } else {
        shiftRightByYear(-1);
      }
    };

    const handleNextYear = () => {
      if (isLeft) {
        shiftLeftByYear(1);
      } else {
        shiftRightByYear(1);
      }
    };

    const handlePrevMonth = () => {
      if (isLeft) {
        setLeftPanel(addPanelStep(leftPanel, activeView, -1));
      } else {
        setRightPanel(addPanelStep(rightPanel, activeView, -1));
      }
    };

    const handleNextMonth = () => {
      if (isLeft) {
        setLeftPanel(addPanelStep(leftPanel, activeView, 1));
      } else {
        setRightPanel(addPanelStep(rightPanel, activeView, 1));
      }
    };

    const decadeStart = Math.floor(panelDate.year() / 10) * 10;
    const yearLabel = panelDate.format("YYYY");
    const monthLabel = panelDate.locale(resolvedLocale).format("MMMM");

    const gridAriaLabel =
      activeView === "year"
        ? `${decadeStart} - ${decadeStart + 9}`
        : activeView === "month" || activeView === "quarter"
          ? yearLabel
          : panelDate.locale(resolvedLocale).format("MMMM YYYY");

    const canDrillFromDate = panelCount === 1 && activeView === "date";
    const canDrillFromMonth = panelCount === 1 && activeView === "month";

    return (
      <div
        key={`panel-${panelIndex}`}
        data-slot="calendar-panel"
        className="flex w-full flex-col gap-3"
      >
        <div className="flex h-(--cell-size) items-center justify-between gap-1">
          <div className="flex items-center gap-0.5">
            {showPrevNav ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Previous year"
                disabled={prevYearDisabled}
                onClick={handlePrevYear}
                className="size-7 p-0 select-none"
              >
                {prevYearIcon ?? <ChevronsLeftIcon className="size-4" />}
              </Button>
            ) : (
              <span className="size-7" aria-hidden="true" />
            )}
            {showMonthNav &&
              (showPrevNav ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Previous month"
                  disabled={prevMonthDisabled}
                  onClick={handlePrevMonth}
                  className="size-7 p-0 select-none"
                >
                  {prevMonthIcon ?? <ChevronLeftIcon className="size-4" />}
                </Button>
              ) : (
                <span className="size-7" aria-hidden="true" />
              ))}
          </div>

          <div className="flex items-center justify-center gap-1 text-sm font-medium whitespace-nowrap select-none">
            {activeView === "year" ? (
              <span>
                {decadeStart} - {decadeStart + 9}
              </span>
            ) : activeView === "month" || activeView === "quarter" ? (
              canDrillFromMonth ? (
                <button
                  type="button"
                  aria-label={`${yearLabel}, select year`}
                  onClick={() => {
                    setDrillView("year");
                    onPanelChange?.(panelDate, "year");
                  }}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "xs" }),
                    "h-7 px-1.5 text-sm font-medium",
                  )}
                >
                  {yearLabel}
                </button>
              ) : (
                <span>{yearLabel}</span>
              )
            ) : canDrillFromDate ? (
              <>
                <button
                  type="button"
                  aria-label={`${monthLabel}, select month`}
                  onClick={() => {
                    setDrillView("month");
                    onPanelChange?.(panelDate, "month");
                  }}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "xs" }),
                    "h-7 px-1.5 text-sm font-medium",
                  )}
                >
                  {monthLabel}
                </button>
                <button
                  type="button"
                  aria-label={`${yearLabel}, select year`}
                  onClick={() => {
                    setDrillView("year");
                    onPanelChange?.(panelDate, "year");
                  }}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "xs" }),
                    "h-7 px-1.5 text-sm font-medium",
                  )}
                >
                  {yearLabel}
                </button>
              </>
            ) : (
              <span>{panelDate.locale(resolvedLocale).format("MMMM YYYY")}</span>
            )}
          </div>

          <div className="flex items-center gap-0.5">
            {showMonthNav &&
              (showNextNav ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Next month"
                  disabled={nextMonthDisabled}
                  onClick={handleNextMonth}
                  className="size-7 p-0 select-none"
                >
                  {nextMonthIcon ?? <ChevronRightIcon className="size-4" />}
                </Button>
              ) : (
                <span className="size-7" aria-hidden="true" />
              ))}
            {showNextNav ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Next year"
                disabled={nextYearDisabled}
                onClick={handleNextYear}
                className="size-7 p-0 select-none"
              >
                {nextYearIcon ?? <ChevronsRightIcon className="size-4" />}
              </Button>
            ) : (
              <span className="size-7" aria-hidden="true" />
            )}
          </div>
        </div>

        {(activeView === "date" || activeView === "week") &&
          renderDateOrWeekGrid(panelDate, gridAriaLabel)}
        {activeView === "month" && renderMonthGrid(panelDate, gridAriaLabel)}
        {activeView === "quarter" && renderQuarterGrid(panelDate, gridAriaLabel)}
        {activeView === "year" && renderYearGrid(panelDate, gridAriaLabel)}
      </div>
    );
  };

  const renderDateOrWeekGrid = (panelDate: Dayjs, gridAriaLabel: string) => {
    const days = getMonthDaysGrid(panelDate, resolvedLocale);
    const weeks = chunkArray(days, 7);

    const hoveredWeekStart =
      activeView === "week" && effectiveHovered
        ? getWeekRange(effectiveHovered, resolvedLocale)[0]
        : null;

    return (
      <table
        role="grid"
        aria-label={gridAriaLabel}
        className="w-full border-collapse"
        onMouseLeave={() => updateHovered(null)}
      >
        <thead>
          <tr role="row" className="flex w-full">
            {localeMeta.weekdaysMin.map((wd, idx) => (
              <th
                key={`${wd}-${idx}`}
                role="columnheader"
                scope="col"
                className="flex-1 rounded-(--cell-radius) pb-1 text-center text-[0.8rem] font-normal text-muted-foreground select-none"
              >
                {wd}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((weekDays, rowIndex) => {
            const rowWeekStart = weekDays[0] ? getWeekRange(weekDays[0], resolvedLocale)[0] : null;

            const isWeekHovered = Boolean(
              hoveredWeekStart && rowWeekStart && hoveredWeekStart.isSame(rowWeekStart, "day"),
            );

            return (
              <tr
                key={`week-${rowIndex}`}
                role="row"
                className={cn(
                  "mt-1 flex w-full rounded-(--cell-radius)",
                  isWeekHovered && "bg-muted/70",
                )}
              >
                {weekDays.map((day) => {
                  const isPrevMonth =
                    day.year() < panelDate.year() ||
                    (day.year() === panelDate.year() && day.month() < panelDate.month());

                  const isNextMonth =
                    day.year() > panelDate.year() ||
                    (day.year() === panelDate.year() && day.month() > panelDate.month());

                  const isOutside = isPrevMonth || isNextMonth;

                  if (isOutside && !showOutsideDays) {
                    return <td key={day.format("YYYY-MM-DD")} className="flex-1 p-0" />;
                  }

                  const isToday = day.isSame(today, "day");
                  const disabled = isPeriodDisabled(day, activeView, disabledDate, resolvedLocale);
                  const sel = evaluateSelectionState(day, activeView);

                  const cellType: CalendarCellType = isPrevMonth
                    ? "prev-month"
                    : isNextMonth
                      ? "next-month"
                      : activeView === "week"
                        ? "week"
                        : isToday
                          ? "today"
                          : "normal";

                  const context: CalendarCellContext = {
                    date: day.toDate(),
                    dayjs: day,
                    text: day.date(),
                    isCurrent: !isOutside,
                    isSelected: sel.isSelected,
                    disabled,
                    inRange: sel.inRange,
                    start: sel.start,
                    end: sel.end,
                    type: cellType,
                  };

                  const formattedDateLabel = day
                    .locale(resolvedLocale)
                    .format("dddd, MMMM D, YYYY");

                  const ariaLabelParts = [formattedDateLabel];

                  if (isToday) {
                    ariaLabelParts.unshift("Today");
                  }

                  if (sel.isSelected) {
                    ariaLabelParts.push("selected");
                  }

                  const isSingleSelected = sel.isSelected && !sel.start && !sel.end && !sel.inRange;
                  const isRangeMiddle = sel.inRange && !sel.start && !sel.end;

                  return (
                    <td
                      key={day.format("YYYY-MM-DD")}
                      role="gridcell"
                      aria-selected={sel.isSelected}
                      data-selected={sel.isSelected ? "true" : undefined}
                      className={cn(
                        "relative flex-1 p-0 text-center select-none",
                        sel.inRange && "bg-muted",
                        sel.start && "rounded-l-(--cell-radius) bg-muted",
                        sel.end && "rounded-r-(--cell-radius) bg-muted",
                        isToday &&
                          !sel.isSelected &&
                          !sel.inRange &&
                          "rounded-(--cell-radius) bg-muted",
                      )}
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={disabled}
                        aria-label={ariaLabelParts.join(", ")}
                        data-day={day.format("YYYY-MM-DD")}
                        data-today={isToday ? "true" : undefined}
                        data-outside={isOutside ? "true" : undefined}
                        data-selected-single={isSingleSelected ? "true" : undefined}
                        data-range-start={sel.start ? "true" : undefined}
                        data-range-end={sel.end ? "true" : undefined}
                        data-range-middle={isRangeMiddle ? "true" : undefined}
                        onMouseEnter={() => {
                          if (!disabled) {
                            updateHovered(day);
                          }
                        }}
                        onClick={() => {
                          if (!disabled) {
                            handleCellClick(day);
                          }
                        }}
                        className={cn(
                          "relative z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-0.5 border-0 p-0 leading-none font-normal",
                          isOutside && !sel.isSelected && !sel.inRange && "text-muted-foreground",
                          isSingleSelected &&
                            "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                          (sel.start || sel.end) &&
                            "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                          sel.start && "rounded-(--cell-radius) rounded-l-(--cell-radius)",
                          sel.end && "rounded-(--cell-radius) rounded-r-(--cell-radius)",
                          isRangeMiddle && "rounded-none bg-transparent text-foreground",
                          activeView === "week" &&
                            sel.inRange &&
                            !sel.start &&
                            !sel.end &&
                            "bg-muted text-foreground",
                          disabled && "opacity-40",
                          cellClassName?.(day),
                        )}
                      >
                        {renderCell ? renderCell(context) : context.text}
                      </Button>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  };

  const renderMonthGrid = (panelDate: Dayjs, gridAriaLabel: string) => {
    const months = getMonthsGrid(panelDate, resolvedLocale);
    const rows = chunkArray(months, 3);
    const currentMonth = today.startOf("month");

    return (
      <table
        role="grid"
        aria-label={gridAriaLabel}
        className="w-full border-collapse"
        onMouseLeave={() => updateHovered(null)}
      >
        <tbody>
          {rows.map((rowMonths, rowIdx) => (
            <tr key={`month-row-${rowIdx}`} role="row" className="mt-1.5 flex w-full gap-1.5">
              {rowMonths.map((monthDate) => {
                const isCurrent = monthDate.isSame(currentMonth, "month");

                const disabled =
                  panelCount === 1 && drillView !== null
                    ? false
                    : isPeriodDisabled(monthDate, "month", disabledDate, resolvedLocale);

                const sel = evaluateSelectionState(monthDate, "month");
                const text = localeMeta.monthsShort[monthDate.month()] ?? monthDate.format("MMM");

                const context: CalendarCellContext = {
                  date: monthDate.toDate(),
                  dayjs: monthDate,
                  text,
                  isCurrent,
                  isSelected: sel.isSelected,
                  disabled,
                  inRange: sel.inRange,
                  start: sel.start,
                  end: sel.end,
                  type: "month",
                };

                const isSingleSelected = sel.isSelected && !sel.start && !sel.end && !sel.inRange;
                const isRangeMiddle = sel.inRange && !sel.start && !sel.end;
                const fullMonthLabel = monthDate.locale(resolvedLocale).format("MMMM YYYY");

                const monthAriaLabel = fullMonthLabel
                  .toLowerCase()
                  .split(/\s+/)
                  .includes(text.toLowerCase())
                  ? fullMonthLabel
                  : `${text}, ${fullMonthLabel}`;

                return (
                  <td
                    key={monthDate.format("YYYY-MM")}
                    role="gridcell"
                    aria-selected={sel.isSelected}
                    className={cn("flex-1 p-0", sel.inRange && "rounded-(--cell-radius) bg-muted")}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={disabled}
                      aria-label={monthAriaLabel}
                      data-month={monthDate.format("YYYY-MM")}
                      data-selected-single={isSingleSelected ? "true" : undefined}
                      data-range-start={sel.start ? "true" : undefined}
                      data-range-end={sel.end ? "true" : undefined}
                      data-range-middle={isRangeMiddle ? "true" : undefined}
                      onMouseEnter={() => {
                        if (!disabled) {
                          updateHovered(monthDate);
                        }
                      }}
                      onClick={() => {
                        if (!disabled) {
                          handleCellClick(monthDate);
                        }
                      }}
                      className={cn(
                        "h-9 w-full font-normal",
                        isCurrent && !sel.isSelected && "bg-muted font-medium",
                        (isSingleSelected || sel.start || sel.end) &&
                          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                        isRangeMiddle && "bg-muted text-foreground",
                        cellClassName?.(monthDate),
                      )}
                    >
                      {renderCell ? renderCell(context) : context.text}
                    </Button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const renderQuarterGrid = (panelDate: Dayjs, gridAriaLabel: string) => {
    const quarters = getQuartersGrid(panelDate);
    const currentQuarter = today.startOf("quarter");

    return (
      <table
        role="grid"
        aria-label={gridAriaLabel}
        className="w-full border-collapse"
        onMouseLeave={() => updateHovered(null)}
      >
        <tbody>
          <tr role="row" className="mt-2 flex w-full gap-1.5">
            {quarters.map((quarterDate) => {
              const qNum = quarterDate.quarter();
              const text = `Q${qNum}`;

              const isCurrent =
                quarterDate.year() === currentQuarter.year() &&
                quarterDate.quarter() === currentQuarter.quarter();

              const disabled = isPeriodDisabled(
                quarterDate,
                "quarter",
                disabledDate,
                resolvedLocale,
              );

              const sel = evaluateSelectionState(quarterDate, "quarter");

              const context: CalendarCellContext = {
                date: quarterDate.toDate(),
                dayjs: quarterDate,
                text,
                isCurrent,
                isSelected: sel.isSelected,
                disabled,
                inRange: sel.inRange,
                start: sel.start,
                end: sel.end,
                type: "quarter",
              };

              const isSingleSelected = sel.isSelected && !sel.start && !sel.end && !sel.inRange;
              const isRangeMiddle = sel.inRange && !sel.start && !sel.end;

              return (
                <td
                  key={`${quarterDate.year()}-Q${qNum}`}
                  role="gridcell"
                  aria-selected={sel.isSelected}
                  className={cn("flex-1 p-0", sel.inRange && "rounded-(--cell-radius) bg-muted")}
                >
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={disabled}
                    aria-label={`Q${qNum} ${quarterDate.year()}`}
                    data-quarter={`${quarterDate.year()}-Q${qNum}`}
                    data-selected-single={isSingleSelected ? "true" : undefined}
                    data-range-start={sel.start ? "true" : undefined}
                    data-range-end={sel.end ? "true" : undefined}
                    data-range-middle={isRangeMiddle ? "true" : undefined}
                    onMouseEnter={() => {
                      if (!disabled) {
                        updateHovered(quarterDate);
                      }
                    }}
                    onClick={() => {
                      if (!disabled) {
                        handleCellClick(quarterDate);
                      }
                    }}
                    className={cn(
                      "h-10 w-full font-normal",
                      isCurrent && !sel.isSelected && "bg-muted font-medium",
                      (isSingleSelected || sel.start || sel.end) &&
                        "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                      isRangeMiddle && "bg-muted text-foreground",
                      cellClassName?.(quarterDate),
                    )}
                  >
                    {renderCell ? renderCell(context) : context.text}
                  </Button>
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    );
  };

  const renderYearGrid = (panelDate: Dayjs, gridAriaLabel: string) => {
    const years = getDecadeYearsGrid(panelDate);
    const rows = chunkArray(years, 4);
    const currentYear = today.year();

    return (
      <table
        role="grid"
        aria-label={gridAriaLabel}
        className="w-full border-collapse"
        onMouseLeave={() => updateHovered(null)}
      >
        <tbody>
          {rows.map((rowYears, rowIdx) => (
            <tr key={`year-row-${rowIdx}`} role="row" className="mt-1.5 flex w-full gap-1.5">
              {rowYears.map((yearDate) => {
                const yr = yearDate.year();
                const isCurrent = yr === currentYear;

                const disabled =
                  panelCount === 1 && drillView !== null
                    ? false
                    : isPeriodDisabled(yearDate, "year", disabledDate, resolvedLocale);

                const sel = evaluateSelectionState(yearDate, "year");

                const context: CalendarCellContext = {
                  date: yearDate.toDate(),
                  dayjs: yearDate,
                  text: yr,
                  isCurrent,
                  isSelected: sel.isSelected,
                  disabled,
                  inRange: sel.inRange,
                  start: sel.start,
                  end: sel.end,
                  type: "year",
                };

                const isSingleSelected = sel.isSelected && !sel.start && !sel.end && !sel.inRange;
                const isRangeMiddle = sel.inRange && !sel.start && !sel.end;

                return (
                  <td
                    key={yr}
                    role="gridcell"
                    aria-selected={sel.isSelected}
                    className={cn("flex-1 p-0", sel.inRange && "rounded-(--cell-radius) bg-muted")}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={disabled}
                      aria-label={String(yr)}
                      data-year={String(yr)}
                      data-selected-single={isSingleSelected ? "true" : undefined}
                      data-range-start={sel.start ? "true" : undefined}
                      data-range-end={sel.end ? "true" : undefined}
                      data-range-middle={isRangeMiddle ? "true" : undefined}
                      onMouseEnter={() => {
                        if (!disabled) {
                          updateHovered(yearDate);
                        }
                      }}
                      onClick={() => {
                        if (!disabled) {
                          handleCellClick(yearDate);
                        }
                      }}
                      className={cn(
                        "h-9 w-full font-normal",
                        isCurrent && !sel.isSelected && "bg-muted font-medium",
                        (isSingleSelected || sel.start || sel.end) &&
                          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
                        isRangeMiddle && "bg-muted text-foreground",
                        cellClassName?.(yearDate),
                      )}
                    >
                      {renderCell ? renderCell(context) : context.text}
                    </Button>
                  </td>
                );
              })}
              {rowYears.length < 4 &&
                Array.from({ length: 4 - rowYears.length }, (_, emptyIdx) => (
                  <td key={`empty-${emptyIdx}`} className="flex-1 p-0" aria-hidden="true" />
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div
      data-slot="calendar"
      className={cn(
        "group/calendar w-fit bg-background p-2.5 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(7)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
        className,
      )}
    >
      <div
        className={cn("flex flex-col gap-4", panelCount === 2 ? "md:flex-row md:gap-5" : undefined)}
      >
        {renderPanel(0, leftPanel)}
        {panelCount === 2 && renderPanel(1, rightPanel)}
      </div>
    </div>
  );
}

export { Calendar };
