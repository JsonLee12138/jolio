import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import "dayjs/locale/zh-cn";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarDaysIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  Trash2Icon,
} from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { DatePicker, DateRangePicker } from "@/components/ui/date-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { dayjs, type Dayjs } from "@/lib/date";

const meta = {
  title: "UI/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <DatePicker placeholder="Pick an event date" defaultPickerValue="2026-06-01" />,
};

export const WithField: Story = {
  render: () => (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="release-date">Release date</FieldLabel>
      <DatePicker
        id="release-date"
        className="w-full"
        defaultValue={dayjs("2026-06-15")}
        defaultPickerValue="2026-06-01"
      />
      <FieldDescription>Choose the target release window for this registry build.</FieldDescription>
    </Field>
  ),
};

function OtherMeasurementsDemo() {
  const [week, setWeek] = React.useState<Dayjs | undefined>(dayjs("2026-06-08"));
  const [month, setMonth] = React.useState<Dayjs | undefined>(dayjs("2026-06-01"));
  const [year, setYear] = React.useState<Dayjs | undefined>(dayjs("2026-01-01"));
  const [quarter, setQuarter] = React.useState<Dayjs | undefined>(dayjs("2026-04-01"));

  return (
    <div className="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="picker-week">Week</FieldLabel>
        <DatePicker
          id="picker-week"
          type="week"
          value={week}
          onChange={setWeek}
          placeholder="Pick a week"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="picker-month">Month</FieldLabel>
        <DatePicker
          id="picker-month"
          type="month"
          value={month}
          onChange={setMonth}
          placeholder="Pick a month"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="picker-year">Year</FieldLabel>
        <DatePicker
          id="picker-year"
          type="year"
          value={year}
          onChange={setYear}
          placeholder="Pick a year"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="picker-quarter">Quarter</FieldLabel>
        <DatePicker
          id="picker-quarter"
          type="quarter"
          value={quarter}
          onChange={setQuarter}
          placeholder="Pick a quarter"
        />
      </Field>
    </div>
  );
}

export const OtherMeasurements: Story = {
  render: () => <OtherMeasurementsDemo />,
};

function MultipleSelectionDemo() {
  const [dates, setDates] = React.useState<string[]>(["2026-06-05", "2026-06-12"]);
  const [months, setMonths] = React.useState<string[]>(["2026-03", "2026-06"]);
  const [years, setYears] = React.useState<string[]>(["2025", "2026"]);
  const [quarters, setQuarters] = React.useState<string[]>(["2026-Q1", "2026-Q3"]);

  return (
    <div className="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="multi-dates">Multiple dates</FieldLabel>
        <DatePicker
          id="multi-dates"
          type="dates"
          value={dates}
          onChange={setDates}
          valueFormat="YYYY-MM-DD"
          defaultPickerValue="2026-06-01"
          placeholder="Pick dates"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="multi-months">Multiple months</FieldLabel>
        <DatePicker
          id="multi-months"
          type="months"
          value={months}
          onChange={setMonths}
          valueFormat="YYYY-MM"
          defaultPickerValue="2026-01-01"
          placeholder="Pick months"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="multi-years">Multiple years</FieldLabel>
        <DatePicker
          id="multi-years"
          type="years"
          value={years}
          onChange={setYears}
          valueFormat="YYYY"
          defaultPickerValue="2026-01-01"
          placeholder="Pick years"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="multi-quarters">Multiple quarters</FieldLabel>
        <DatePicker
          id="multi-quarters"
          type="quarters"
          value={quarters}
          onChange={setQuarters}
          valueFormat="YYYY-[Q]Q"
          defaultPickerValue="2026-01-01"
          placeholder="Pick quarters"
        />
      </Field>
    </div>
  );
}

export const MultipleSelection: Story = {
  render: () => <MultipleSelectionDemo />,
};

export const Range: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="range-date">Date range</FieldLabel>
        <DateRangePicker
          id="range-date"
          type="daterange"
          defaultValue={["2026-06-08", "2026-06-14"]}
          startPlaceholder="Check-in"
          endPlaceholder="Check-out"
          rangeSeparator="→"
          defaultPickerValue="2026-06-01"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="range-month">Month range</FieldLabel>
        <DateRangePicker
          id="range-month"
          type="monthrange"
          defaultValue={["2026-03", "2026-08"]}
          startPlaceholder="Start month"
          endPlaceholder="End month"
          defaultPickerValue="2026-01-01"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="range-year">Year range</FieldLabel>
        <DateRangePicker
          id="range-year"
          type="yearrange"
          defaultValue={["2025", "2028"]}
          startPlaceholder="Start year"
          endPlaceholder="End year"
          defaultPickerValue="2025-01-01"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="range-quarter">Quarter range</FieldLabel>
        <DateRangePicker
          id="range-quarter"
          type="quarterrange"
          defaultValue={["2026-Q1", "2026-Q4"]}
          startPlaceholder="Start quarter"
          endPlaceholder="End quarter"
          defaultPickerValue="2026-01-01"
        />
      </Field>
    </div>
  ),
};

function ShortcutsAndDynamicRangeLimitDemo() {
  const [range, setRange] = React.useState<[Dayjs, Dayjs] | undefined>(undefined);
  const [calendarDates, setCalendarDates] = React.useState<[Dayjs | null, Dayjs | null]>([
    null,
    null,
  ]);

  const disabledDate = React.useCallback(
    (current: Dayjs) => {
      if (current.isAfter(dayjs("2026-06-25"), "day")) {
        return true;
      }
      const [draftStart, draftEnd] = calendarDates;
      if (draftStart && !draftEnd) {
        return Math.abs(current.startOf("day").diff(draftStart.startOf("day"), "day")) > 6;
      }
      return false;
    },
    [calendarDates],
  );

  return (
    <div className="flex flex-col items-start gap-2">
      <Field className="w-auto">
        <FieldLabel htmlFor="shortcuts-range-picker">Max 7-day range with shortcuts</FieldLabel>
        <DateRangePicker
          id="shortcuts-range-picker"
          value={range}
          onChange={setRange}
          onCalendarChange={setCalendarDates}
          disabledDate={disabledDate}
          defaultPickerValue="2026-06-01"
          shortcuts={[
            {
              text: "First week of June",
              value: [dayjs("2026-06-01"), dayjs("2026-06-07")],
            },
            {
              text: "Mid June (5 days)",
              value: () => [dayjs("2026-06-10"), dayjs("2026-06-14")],
            },
            {
              text: "Late June (Disabled)",
              value: [dayjs("2026-06-24"), dayjs("2026-06-28")],
            },
          ]}
        />
      </Field>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        Committed:{" "}
        {range ? `${range[0].format("YYYY-MM-DD")} ~ ${range[1].format("YYYY-MM-DD")}` : "None"}
      </p>
    </div>
  );
}

export const ShortcutsAndDynamicRangeLimit: Story = {
  render: () => <ShortcutsAndDynamicRangeLimitDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: /Max 7-day range with shortcuts/ });
    await userEvent.click(trigger);

    let dialog: HTMLElement;
    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );

    const disabledShortcut = within(dialog!).getByRole("button", {
      name: "Late June (Disabled)",
    });
    await expect(disabledShortcut).toBeDisabled();

    const june10 = within(dialog!)
      .getAllByRole("button")
      .find((btn) => btn.getAttribute("data-day") === "2026-06-10");
    await expect(june10).toBeDefined();
    await userEvent.click(june10!);

    await waitFor(
      async () => {
        const june20 = within(dialog!)
          .getAllByRole("button")
          .find((btn) => btn.getAttribute("data-day") === "2026-06-20");
        await expect(june20).toBeDefined();
        await expect(june20!).toBeDisabled();
      },
      { timeout: 3000 },
    );

    await userEvent.keyboard("{Escape}");
    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    await userEvent.click(trigger);
    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );

    const midJuneShortcut = within(dialog!).getByRole("button", {
      name: "Mid June (5 days)",
    });
    await expect(midJuneShortcut).toBeEnabled();
    await userEvent.click(midJuneShortcut);

    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(canvasElement).toHaveTextContent("Committed: 2026-06-10 ~ 2026-06-14");
      },
      { timeout: 3000 },
    );
  },
};

export const UnlinkAndSinglePanel: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <Field className="w-auto">
        <FieldLabel htmlFor="unlink-panels-picker">Unlinked dual panels</FieldLabel>
        <DateRangePicker
          id="unlink-panels-picker"
          unlinkPanels
          defaultValue={["2026-06-08", "2026-08-14"]}
        />
      </Field>
      <Field className="w-auto">
        <FieldLabel htmlFor="single-panel-picker">Single panel range</FieldLabel>
        <DateRangePicker
          id="single-panel-picker"
          singlePanel
          defaultValue={["2026-06-08", "2026-06-18"]}
        />
      </Field>
    </div>
  ),
};

function DefaultTimeAndValueFormatDemo() {
  const [range, setRange] = React.useState<[string, string] | undefined>(undefined);

  return (
    <div className="flex flex-col items-start gap-2">
      <Field className="w-auto">
        <FieldLabel htmlFor="default-time-range-picker">
          Formatted range with default time
        </FieldLabel>
        <DateRangePicker
          id="default-time-range-picker"
          value={range}
          onChange={setRange}
          valueFormat="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD"
          defaultTime={["00:00:00", "23:59:59"]}
          defaultPickerValue="2026-06-01"
        />
      </Field>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        Emitted valueFormat: {range ? `${range[0]} ~ ${range[1]}` : "None"}
      </p>
    </div>
  );
}

export const DefaultTimeAndValueFormat: Story = {
  render: () => <DefaultTimeAndValueFormatDemo />,
};

export const StatesAndSizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-auto">
          <FieldLabel htmlFor="picker-size-sm">Small</FieldLabel>
          <DatePicker
            id="picker-size-sm"
            size="sm"
            defaultValue="2026-06-10"
            defaultPickerValue="2026-06-01"
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="picker-size-default">Default</FieldLabel>
          <DatePicker
            id="picker-size-default"
            size="default"
            defaultValue="2026-06-10"
            defaultPickerValue="2026-06-01"
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="picker-size-lg">Large</FieldLabel>
          <DatePicker
            id="picker-size-lg"
            size="lg"
            defaultValue="2026-06-10"
            defaultPickerValue="2026-06-01"
          />
        </Field>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-auto">
          <FieldLabel htmlFor="picker-non-clearable">Non-clearable</FieldLabel>
          <DatePicker
            id="picker-non-clearable"
            clearable={false}
            defaultValue="2026-06-10"
            defaultPickerValue="2026-06-01"
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="picker-readonly">Read-only</FieldLabel>
          <DatePicker
            id="picker-readonly"
            readOnly
            defaultValue="2026-06-10"
            defaultPickerValue="2026-06-01"
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="picker-disabled">Disabled</FieldLabel>
          <DatePicker
            id="picker-disabled"
            disabled
            defaultValue="2026-06-10"
            defaultPickerValue="2026-06-01"
          />
        </Field>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const smallTrigger = canvas.getByRole("button", { name: "Small" });
    const defaultTrigger = canvas.getByRole("button", { name: "Default" });
    const largeTrigger = canvas.getByRole("button", { name: "Large" });
    const readOnlyTrigger = canvas.getByRole("button", { name: "Read-only" });
    const disabledTrigger = canvas.getByRole("button", { name: "Disabled" });

    await expect(smallTrigger).toHaveClass("h-7");
    await expect(defaultTrigger).toHaveClass("h-8");
    await expect(largeTrigger).toHaveClass("h-9");
    await expect(readOnlyTrigger).toHaveAttribute("data-readonly", "true");
    await expect(readOnlyTrigger).not.toHaveAttribute("aria-readonly");
    await expect(readOnlyTrigger).toBeEnabled();
    await expect(disabledTrigger).toBeDisabled();

    // Only the 3 clearable interactive size triggers should have sibling Clear buttons
    await expect(canvas.getAllByRole("button", { name: "Clear selection" })).toHaveLength(3);

    await userEvent.click(readOnlyTrigger);
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
  },
};

export const CustomCellAndLocale: Story = {
  render: () => (
    <Field className="w-auto">
      <FieldLabel htmlFor="picker-zh-cn">Chinese locale</FieldLabel>
      <DatePicker
        id="picker-zh-cn"
        locale="zh-cn"
        defaultValue="2026-06-10"
        defaultPickerValue="2026-06-01"
        format="YYYY年MM月DD日"
        prefixIcon={<CalendarDaysIcon data-icon="inline-start" />}
        clearIcon={<Trash2Icon className="size-3.5" />}
        prevMonthIcon={<ArrowLeftIcon className="size-4" />}
        nextMonthIcon={<ArrowRightIcon className="size-4" />}
        prevYearIcon={<ChevronsLeftIcon className="size-4" />}
        nextYearIcon={<ChevronsRightIcon className="size-4" />}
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
      />
    </Field>
  ),
};

function InteractivePickerDemo() {
  const [single, setSingle] = React.useState<string | null>(null);
  const [multi, setMulti] = React.useState<string[]>([]);
  const [range, setRange] = React.useState<[string, string] | undefined>(undefined);

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-col gap-1">
        <DatePicker
          placeholder="Select scheduled date"
          value={single}
          valueOnClear={null}
          valueFormat="YYYY-MM-DD"
          onChange={setSingle}
          defaultPickerValue="2026-06-01"
          showOutsideDays={false}
        />
        <p data-testid="single-output" className="text-xs text-muted-foreground">
          {single ?? "empty"}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <DatePicker
          type="dates"
          placeholder="Select multiple dates"
          value={multi}
          valueFormat="YYYY-MM-DD"
          onChange={setMulti}
          defaultPickerValue="2026-06-01"
          showOutsideDays={false}
        />
        <p data-testid="multi-output" className="text-xs text-muted-foreground">
          {multi.join(", ") || "empty"}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <DateRangePicker
          startPlaceholder="Sprint start"
          endPlaceholder="Sprint end"
          value={range}
          valueFormat="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD"
          defaultTime={["00:00:00", "23:59:59"]}
          onChange={setRange}
          defaultPickerValue="2026-06-01"
          showOutsideDays={false}
        />
        <p data-testid="range-output" className="text-xs text-muted-foreground">
          {range ? `${range[0]} ~ ${range[1]}` : "empty"}
        </p>
      </div>
    </div>
  );
}

export const Interactive: Story = {
  render: () => <InteractivePickerDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const singleTrigger = canvas.getByRole("button", { name: "Select scheduled date" });
    await expect(singleTrigger).toHaveTextContent("Select scheduled date");
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(singleTrigger);

    let dialog: HTMLElement;
    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );

    const day18Button = within(dialog!)
      .getAllByRole("button")
      .find((btn) => btn.hasAttribute("data-day") && btn.textContent?.trim() === "18");
    await expect(day18Button).toBeDefined();
    await userEvent.click(day18Button!);

    await waitFor(
      async () => {
        await expect(singleTrigger).toHaveTextContent("2026-06-18");
        await expect(canvas.getByTestId("single-output")).toHaveTextContent("2026-06-18");
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );

    const clearButton = canvas.getByRole("button", { name: "Clear selection" });
    await userEvent.click(clearButton);

    await waitFor(
      async () => {
        await expect(singleTrigger).toHaveTextContent("Select scheduled date");
        await expect(canvas.getByTestId("single-output")).toHaveTextContent("empty");
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    const multiTrigger = canvas.getByRole("button", { name: "Select multiple dates" });
    await userEvent.click(multiTrigger);

    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );

    const findDayInDialog = (dayText: string) =>
      within(dialog!)
        .getAllByRole("button")
        .find((btn) => btn.hasAttribute("data-day") && btn.textContent?.trim() === dayText);

    await userEvent.click(findDayInDialog("5")!);
    await userEvent.click(findDayInDialog("12")!);
    await expect(body.getByRole("dialog")).toBeVisible();

    const confirmButton = within(dialog!).getByRole("button", { name: "Confirm" });
    await userEvent.click(confirmButton);

    await waitFor(
      async () => {
        await expect(multiTrigger).toHaveTextContent("2026-06-05, 2026-06-12");
        await expect(canvas.getByTestId("multi-output")).toHaveTextContent(
          "2026-06-05, 2026-06-12",
        );
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    const rangeTrigger = canvas.getByRole("button", { name: /Sprint start.*Sprint end/ });
    await userEvent.click(rangeTrigger);

    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );

    const june10Button = within(dialog!)
      .getAllByRole("button")
      .find((btn) => btn.getAttribute("data-day") === "2026-06-10");
    const june14Button = within(dialog!)
      .getAllByRole("button")
      .find((btn) => btn.getAttribute("data-day") === "2026-06-14");

    await expect(june10Button).toBeDefined();
    await expect(june14Button).toBeDefined();

    await userEvent.click(june10Button!);
    await expect(body.getByRole("dialog")).toBeVisible();
    await userEvent.click(june14Button!);

    await waitFor(
      async () => {
        await expect(canvas.getByTestId("range-output")).toHaveTextContent(
          "2026-06-10 00:00:00 ~ 2026-06-14 23:59:59",
        );
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );
  },
};
