import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import "dayjs/locale/zh-cn";
import { ArrowLeftIcon, ArrowRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Calendar } from "@/components/ui/calendar";
import { dayjs, getWeekRange, type Dayjs } from "@/lib/date";
import { useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Calendar",
  component: Calendar,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Calendar>;

export default meta;

type Story = StoryObj<typeof meta>;

function SingleCalendarDemo() {
  const [date, setDate] = React.useState<Dayjs | null>(dayjs("2026-06-10"));
  const { isZh, text } = useStoryLocale();

  return (
    <div className="flex flex-col items-start gap-3">
      <Calendar
        mode="single"
        locale={isZh ? "zh-cn" : "en"}
        defaultMonth={dayjs("2026-06-01")}
        selected={date}
        onSelect={(next) => setDate(next && dayjs.isDayjs(next) ? next : null)}
        className="rounded-lg border"
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {text("Selected", "已选")}: {date ? date.format("YYYY-MM-DD") : text("None", "无")}
      </p>
    </div>
  );
}

export const Default: Story = {
  render: () => <SingleCalendarDemo />,
};

function WeekSelectionDemo() {
  const [weekDate, setWeekDate] = React.useState<Dayjs | null>(dayjs("2026-06-08"));
  const { isZh, text } = useStoryLocale();
  const range = weekDate ? getWeekRange(weekDate) : null;

  return (
    <div className="flex flex-col items-start gap-3">
      <Calendar
        view="week"
        mode="single"
        locale={isZh ? "zh-cn" : "en"}
        defaultMonth={dayjs("2026-06-01")}
        selected={weekDate}
        onSelect={(next) => setWeekDate(next && dayjs.isDayjs(next) ? next : null)}
        className="rounded-lg border"
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {text("Week", "周次")}:{" "}
        {range
          ? `${weekDate?.format("gggg-[W]ww")} (${range[0].format("YYYY-MM-DD")} ~ ${range[1].format("YYYY-MM-DD")})`
          : text("None", "无")}
      </p>
    </div>
  );
}

export const WeekSelection: Story = {
  render: () => <WeekSelectionDemo />,
};

function MonthQuarterYearViewsDemo() {
  const [month, setMonth] = React.useState<Dayjs | null>(dayjs("2026-06-01"));
  const [quarter, setQuarter] = React.useState<Dayjs | null>(dayjs("2026-04-01"));
  const [year, setYear] = React.useState<Dayjs | null>(dayjs("2026-01-01"));
  const { isZh, text } = useStoryLocale();

  return (
    <div className="flex flex-wrap items-start gap-4">
      <div className="flex flex-col gap-2">
        <Calendar
          view="month"
          mode="single"
          locale={isZh ? "zh-cn" : "en"}
          selected={month}
          onSelect={(next) => setMonth(next && dayjs.isDayjs(next) ? next : null)}
          className="rounded-lg border"
        />
        <p className="text-xs text-muted-foreground">
          {text("Month", "月份")}: {month ? month.format("YYYY-MM") : text("None", "无")}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Calendar
          view="quarter"
          mode="single"
          locale={isZh ? "zh-cn" : "en"}
          selected={quarter}
          onSelect={(next) => setQuarter(next && dayjs.isDayjs(next) ? next : null)}
          className="rounded-lg border"
        />
        <p className="text-xs text-muted-foreground">
          {text("Quarter", "季度")}: {quarter ? quarter.format("YYYY-[Q]Q") : text("None", "无")}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Calendar
          view="year"
          mode="single"
          locale={isZh ? "zh-cn" : "en"}
          selected={year}
          onSelect={(next) => setYear(next && dayjs.isDayjs(next) ? next : null)}
          className="rounded-lg border"
        />
        <p className="text-xs text-muted-foreground">
          {text("Year", "年份")}: {year ? year.format("YYYY") : text("None", "无")}
        </p>
      </div>
    </div>
  );
}

export const MonthQuarterYearViews: Story = {
  render: () => <MonthQuarterYearViewsDemo />,
};

function MultipleSelectionDemo() {
  const [dates, setDates] = React.useState<Dayjs[]>([
    dayjs("2026-06-05"),
    dayjs("2026-06-12"),
    dayjs("2026-06-19"),
  ]);

  const { isZh, text } = useStoryLocale();

  return (
    <div className="flex flex-col items-start gap-3">
      <Calendar
        mode="multiple"
        locale={isZh ? "zh-cn" : "en"}
        defaultMonth={dayjs("2026-06-01")}
        selected={dates}
        onSelect={(next) => {
          const items: ReadonlyArray<Dayjs | null> = Array.isArray(next) ? next : [];
          setDates(items.filter((item): item is Dayjs => dayjs.isDayjs(item)));
        }}
        className="rounded-lg border"
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {text(`Selected (${dates.length})`, `已选 (${dates.length})`)}:{" "}
        {dates.map((d) => d.format("MM-DD")).join(", ") || text("None", "无")}
      </p>
    </div>
  );
}

export const MultipleSelection: Story = {
  render: () => <MultipleSelectionDemo />,
};

function RangeCalendarDemo() {
  const [range, setRange] = React.useState<[Dayjs | null, Dayjs | null]>([
    dayjs("2026-06-08"),
    dayjs("2026-07-14"),
  ]);

  const { isZh, text } = useStoryLocale();

  return (
    <div className="flex flex-col items-start gap-3">
      <Calendar
        mode="range"
        locale={isZh ? "zh-cn" : "en"}
        defaultMonth={dayjs("2026-06-01")}
        selected={range}
        onSelect={(next) => {
          if (Array.isArray(next) && next.length === 2) {
            setRange([next[0] ?? null, next[1] ?? null]);
          }
        }}
        numberOfMonths={2}
        unlinkPanels
        className="rounded-lg border"
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {text("Range", "范围")}: {range[0]?.format("YYYY-MM-DD") ?? "..."} ~{" "}
        {range[1]?.format("YYYY-MM-DD") ?? "..."}
      </p>
    </div>
  );
}

export const RangeSelection: Story = {
  render: () => <RangeCalendarDemo />,
};

function CustomCellAndLocaleDemo() {
  const [date, setDate] = React.useState<Dayjs | null>(dayjs("2026-06-10"));

  return (
    <div className="flex flex-col items-start gap-3">
      <Calendar
        locale="zh-cn"
        defaultMonth={dayjs("2026-06-01")}
        selected={date}
        onSelect={(next) => setDate(next && dayjs.isDayjs(next) ? next : null)}
        disabledDate={(d) => d.day() === 0 || d.day() === 6}
        cellClassName={(d) =>
          d.date() === 15 ? "font-semibold ring-1 ring-primary/40" : undefined
        }
        renderCell={(cell) => (
          <span className="flex flex-col items-center leading-none">
            <span>{cell.text}</span>
            {cell.isCurrent && cell.dayjs.date() === 15 ? (
              <span aria-hidden="true" className="mt-0.5 size-1 rounded-full bg-current" />
            ) : null}
          </span>
        )}
        prevMonthIcon={<ArrowLeftIcon className="size-4" />}
        nextMonthIcon={<ArrowRightIcon className="size-4" />}
        prevYearIcon={<ChevronsLeftIcon className="size-4" />}
        nextYearIcon={<ChevronsRightIcon className="size-4" />}
        className="rounded-lg border"
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        已选日期: {date ? date.locale("zh-cn").format("YYYY年MM月DD日") : "未选择"}
      </p>
    </div>
  );
}

export const CustomCellAndLocale: Story = {
  render: () => <CustomCellAndLocaleDemo />,
};

function InteractiveCalendarDemo() {
  const [selected, setSelected] = React.useState<Dayjs | null>(dayjs("2026-06-10"));
  const { isZh, text } = useStoryLocale();

  return (
    <div className="flex flex-col items-start gap-3">
      <Calendar
        mode="single"
        locale={isZh ? "zh-cn" : "en"}
        defaultMonth={dayjs("2026-06-01")}
        showOutsideDays={false}
        selected={selected}
        onSelect={(next) => setSelected(next && dayjs.isDayjs(next) ? next : null)}
        className="rounded-lg border"
      />
      <p data-testid="selected-date" className="text-sm text-muted-foreground" aria-live="polite">
        {selected
          ? text(`Selected day: ${selected.date()}`, `已选日期: ${selected.date()} 日`)
          : text("No day selected", "未选择日期")}
      </p>
    </div>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveCalendarDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.getByTestId("selected-date")).toHaveTextContent("Selected day: 10");

    const findDayButton = (dayText: string) =>
      canvas
        .getAllByRole("button")
        .find((btn) => btn.hasAttribute("data-day") && btn.textContent?.trim() === dayText);

    const day18Button = findDayButton("18");
    await expect(day18Button).toBeDefined();

    await userEvent.click(day18Button!);
    await waitFor(
      async () => {
        const updatedDay18Button = findDayButton("18");
        await expect(updatedDay18Button).toBeDefined();
        await expect(updatedDay18Button!).toHaveAttribute("data-selected-single", "true");
        await expect(canvas.getByTestId("selected-date")).toHaveTextContent("Selected day: 18");
      },
      { timeout: 3000 },
    );

    const nextMonthButton = canvas.getByRole("button", { name: "Next month" });
    await userEvent.click(nextMonthButton);

    await waitFor(
      async () => {
        await expect(canvas.getByRole("grid", { name: "July 2026" })).toBeVisible();
      },
      { timeout: 3000 },
    );

    const monthHeaderButton = canvas.getByRole("button", { name: "July, select month" });
    await userEvent.click(monthHeaderButton);

    await waitFor(
      async () => {
        const augustButton = canvas.getByRole("button", { name: /August 2026/ });
        await expect(augustButton).toBeVisible();
        await userEvent.click(augustButton);
      },
      { timeout: 3000 },
    );

    await waitFor(
      async () => {
        await expect(canvas.getByRole("grid", { name: "August 2026" })).toBeVisible();
      },
      { timeout: 3000 },
    );
  },
};
