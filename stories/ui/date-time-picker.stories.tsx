import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import "dayjs/locale/zh-cn";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ClockIcon,
  Trash2Icon,
} from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { DateTimePicker, DateTimeRangePicker } from "@/components/ui/date-time-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { dayjs, type Dayjs } from "@/lib/date";

const meta = {
  title: "UI/DateTimePicker",
  component: DateTimePicker,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="default-datetime">Deployment window</FieldLabel>
      <DateTimePicker
        id="default-datetime"
        className="w-full"
        defaultPickerValue="2026-06-01"
        placeholder="Pick deployment date & time"
      />
      <FieldDescription>Select a date and exact HH:mm:ss timestamp.</FieldDescription>
    </Field>
  ),
};

function ShortcutsAndDefaultTimeDemo() {
  const [value, setValue] = React.useState<Dayjs | undefined>(undefined);

  return (
    <div className="flex flex-col items-start gap-2">
      <Field className="w-auto">
        <FieldLabel htmlFor="shortcuts-datetime">Release cutoff</FieldLabel>
        <DateTimePicker
          id="shortcuts-datetime"
          value={value}
          onChange={setValue}
          defaultPickerValue="2026-06-01"
          defaultTime="09:30:00"
          disabledDate={(d) => d.isAfter(dayjs("2026-06-25"), "day")}
          shortcuts={[
            {
              text: "June 12 Noon",
              value: dayjs("2026-06-12 12:00:45"),
            },
            {
              text: "June 20 Evening",
              value: () => dayjs("2026-06-20 18:15:30"),
            },
            {
              text: "June 28 (Disabled)",
              value: dayjs("2026-06-28 08:00:00"),
            },
          ]}
        />
      </Field>
      <p data-testid="shortcut-datetime-output" className="text-xs text-muted-foreground">
        {value ? value.format("YYYY-MM-DD HH:mm:ss") : "None"}
      </p>
    </div>
  );
}

export const WithShortcutsAndDefaultTime: Story = {
  render: () => <ShortcutsAndDefaultTimeDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Release cutoff" });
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
      name: "June 28 (Disabled)",
    });
    await expect(disabledShortcut).toBeDisabled();

    // Verify shortcut keeps its explicit 18:15:30 timestamp instead of defaultTime 09:30:00
    const eveningShortcut = within(dialog!).getByRole("button", { name: "June 20 Evening" });
    await userEvent.click(eveningShortcut);

    const confirmBtn = within(dialog!).getByRole("button", { name: "Confirm" });
    await userEvent.click(confirmBtn);

    await waitFor(
      async () => {
        await expect(canvas.getByTestId("shortcut-datetime-output")).toHaveTextContent(
          "2026-06-20 18:15:30",
        );
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};

function DateTimeRangeDemo() {
  const [range, setRange] = React.useState<[Dayjs, Dayjs] | undefined>(undefined);
  const [calendarDates, setCalendarDates] = React.useState<[Dayjs | null, Dayjs | null]>([
    null,
    null,
  ]);

  const disabledDate = React.useCallback(
    (current: Dayjs) => {
      if (current.isAfter(dayjs("2026-06-26"), "day")) {
        return true;
      }
      const [draftStart, draftEnd] = calendarDates;
      if (draftStart && !draftEnd) {
        return Math.abs(current.startOf("day").diff(draftStart.startOf("day"), "day")) > 7;
      }
      return false;
    },
    [calendarDates],
  );

  return (
    <div className="flex flex-col items-start gap-2">
      <Field className="w-auto">
        <FieldLabel htmlFor="range-datetime-picker">Maintenance window</FieldLabel>
        <DateTimeRangePicker
          id="range-datetime-picker"
          value={range}
          onChange={setRange}
          onCalendarChange={setCalendarDates}
          disabledDate={disabledDate}
          defaultPickerValue="2026-06-01"
          defaultTime={["00:00:00", "23:59:59"]}
          shortcuts={[
            {
              text: "June 10–12 Business Hours",
              value: [dayjs("2026-06-10 09:00:00"), dayjs("2026-06-12 17:30:00")],
            },
            {
              text: "Late June (Disabled)",
              value: [dayjs("2026-06-25 00:00:00"), dayjs("2026-06-29 23:59:59")],
            },
          ]}
        />
      </Field>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        Range:{" "}
        {range
          ? `${range[0].format("YYYY-MM-DD HH:mm:ss")} ~ ${range[1].format("YYYY-MM-DD HH:mm:ss")}`
          : "None"}
      </p>
    </div>
  );
}

export const Range: Story = {
  render: () => <DateTimeRangeDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: /Maintenance window/ });
    await userEvent.click(trigger);

    let dialog: HTMLElement;
    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );

    // Disabled shortcut violates disabledDate (2026-06-29 > 2026-06-26)
    await expect(
      within(dialog!).getByRole("button", { name: "Late June (Disabled)" }),
    ).toBeDisabled();

    // First click triggers onCalendarChange([2026-06-10, null]) -> days > 7 days away become disabled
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

    // Escape closes without Confirm and resets draft + onCalendarChange
    await userEvent.keyboard("{Escape}");
    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(canvasElement).toHaveTextContent("Range: None");
      },
      { timeout: 3000 },
    );

    // Re-open and click shortcut: defaultTime must NOT overwrite shortcut's 09:00:00 / 17:30:00
    await userEvent.click(trigger);
    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.click(
      within(dialog!).getByRole("button", { name: "June 10–12 Business Hours" }),
    );
    await userEvent.click(within(dialog!).getByRole("button", { name: "Confirm" }));

    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(canvasElement).toHaveTextContent(
          "Range: 2026-06-10 09:00:00 ~ 2026-06-12 17:30:00",
        );
      },
      { timeout: 3000 },
    );
  },
};

export const SinglePanelAndUnlink: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-6">
      <Field className="w-auto">
        <FieldLabel htmlFor="unlink-datetime-range">Unlinked dual panels</FieldLabel>
        <DateTimeRangePicker
          id="unlink-datetime-range"
          unlinkPanels
          defaultValue={["2026-06-08 08:00:00", "2026-08-14 18:00:00"]}
        />
      </Field>
      <Field className="w-auto">
        <FieldLabel htmlFor="single-panel-datetime-range">Single panel range</FieldLabel>
        <DateTimeRangePicker
          id="single-panel-datetime-range"
          singlePanel
          defaultValue={["2026-06-08 08:00:00", "2026-06-18 18:00:00"]}
        />
      </Field>
    </div>
  ),
};

function ValueFormatAndLocaleDemo() {
  const [value, setValue] = React.useState<string | null>("2026-06-15 14:30:00");

  return (
    <div className="flex flex-col items-start gap-2">
      <Field className="w-auto">
        <FieldLabel htmlFor="zh-cn-datetime">中文日期时间选择器</FieldLabel>
        <DateTimePicker
          id="zh-cn-datetime"
          locale="zh-cn"
          value={value}
          valueOnClear={null}
          valueFormat="YYYY-MM-DD HH:mm:ss"
          format="YYYY年MM月DD日 HH:mm:ss"
          onChange={setValue}
          defaultPickerValue="2026-06-01"
          prefixIcon={<ClockIcon data-icon="inline-start" />}
          clearIcon={<Trash2Icon className="size-3.5" />}
          prevMonthIcon={<ArrowLeftIcon className="size-4" />}
          nextMonthIcon={<ArrowRightIcon className="size-4" />}
          prevYearIcon={<ChevronsLeftIcon className="size-4" />}
          nextYearIcon={<ChevronsRightIcon className="size-4" />}
          cellClassName={(d) =>
            d.date() === 15 ? "font-semibold ring-1 ring-primary/40" : undefined
          }
        />
      </Field>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        Formatted string: {value ?? "null"}
      </p>
    </div>
  );
}

export const ValueFormatAndLocale: Story = {
  render: () => <ValueFormatAndLocaleDemo />,
};

export const StatesAndSizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-auto">
          <FieldLabel htmlFor="dt-size-sm">Small</FieldLabel>
          <DateTimePicker
            id="dt-size-sm"
            size="sm"
            defaultValue="2026-06-10 09:00:00"
            defaultPickerValue="2026-06-01"
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="dt-size-default">Default</FieldLabel>
          <DateTimePicker
            id="dt-size-default"
            size="default"
            defaultValue="2026-06-10 09:00:00"
            defaultPickerValue="2026-06-01"
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="dt-size-lg">Large</FieldLabel>
          <DateTimePicker
            id="dt-size-lg"
            size="lg"
            defaultValue="2026-06-10 09:00:00"
            defaultPickerValue="2026-06-01"
          />
        </Field>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-auto">
          <FieldLabel htmlFor="dt-non-clearable">Non-clearable</FieldLabel>
          <DateTimePicker
            id="dt-non-clearable"
            clearable={false}
            defaultValue="2026-06-10 09:00:00"
            defaultPickerValue="2026-06-01"
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="dt-readonly">Read-only</FieldLabel>
          <DateTimePicker
            id="dt-readonly"
            readOnly
            defaultValue="2026-06-10 09:00:00"
            defaultPickerValue="2026-06-01"
          />
        </Field>
        <Field className="w-auto">
          <FieldLabel htmlFor="dt-disabled">Disabled</FieldLabel>
          <DateTimePicker
            id="dt-disabled"
            disabled
            defaultValue="2026-06-10 09:00:00"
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
    await expect(canvas.getAllByRole("button", { name: "Clear selection" })).toHaveLength(3);

    await userEvent.click(readOnlyTrigger);
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
  },
};

function InteractiveDateTimeDemo() {
  const [single, setSingle] = React.useState<string | null>(null);
  const [range, setRange] = React.useState<[string, string] | undefined>(undefined);

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-col gap-1">
        <DateTimePicker
          placeholder="Select single date & time"
          value={single}
          valueOnClear={null}
          valueFormat="YYYY-MM-DD HH:mm:ss"
          onChange={setSingle}
          defaultPickerValue="2026-06-01"
          defaultTime="08:00:00"
          showOutsideDays={false}
        />
        <p data-testid="dt-single-output" className="text-xs text-muted-foreground">
          {single ?? "empty"}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <DateTimeRangePicker
          startPlaceholder="Window start"
          endPlaceholder="Window end"
          value={range}
          valueFormat="YYYY-MM-DD HH:mm:ss"
          onChange={setRange}
          defaultPickerValue="2026-06-01"
          defaultTime={["00:00:00", "23:59:59"]}
          showOutsideDays={false}
        />
        <p data-testid="dt-range-output" className="text-xs text-muted-foreground">
          {range ? `${range[0]} ~ ${range[1]}` : "empty"}
        </p>
      </div>
    </div>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveDateTimeDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    // 1. Single DateTimePicker: open, select day 18, set 14:30:45, Confirm
    const singleTrigger = canvas.getByRole("button", { name: "Select single date & time" });
    await expect(singleTrigger).toHaveTextContent("Select single date & time");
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
      .find((btn) => btn.getAttribute("data-day") === "2026-06-18");
    await expect(day18Button).toBeDefined();
    await userEvent.click(day18Button!);

    const hoursGroup = within(dialog!).getByRole("group", { name: "Hours" });
    const minutesGroup = within(dialog!).getByRole("group", { name: "Minutes" });
    const secondsGroup = within(dialog!).getByRole("group", { name: "Seconds" });

    await userEvent.click(within(hoursGroup).getByRole("button", { name: "14" }));
    await userEvent.click(within(minutesGroup).getByRole("button", { name: "30" }));
    await userEvent.click(within(secondsGroup).getByRole("button", { name: "45" }));

    // Clicking outside Confirm (Escape) should revert; clicking Confirm commits
    await expect(within(hoursGroup).getByRole("button", { name: "14" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await userEvent.click(within(dialog!).getByRole("button", { name: "Confirm" }));

    await waitFor(
      async () => {
        await expect(singleTrigger).toHaveTextContent("2026-06-18 14:30:45");
        await expect(canvas.getByTestId("dt-single-output")).toHaveTextContent(
          "2026-06-18 14:30:45",
        );
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );

    // Re-open, change draft hour to 20, press Escape without Confirm -> reverts to 2026-06-18 14:30:45
    await userEvent.click(singleTrigger);
    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );
    await userEvent.click(
      within(within(dialog!).getByRole("group", { name: "Hours" })).getByRole("button", {
        name: "20",
      }),
    );
    await userEvent.keyboard("{Escape}");
    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(singleTrigger).toHaveTextContent("2026-06-18 14:30:45");
        await expect(canvas.getByTestId("dt-single-output")).toHaveTextContent(
          "2026-06-18 14:30:45",
        );
      },
      { timeout: 3000 },
    );

    // 2. Sibling Clear button clears selection
    const clearButton = canvas.getByRole("button", { name: "Clear selection" });
    await userEvent.click(clearButton);

    await waitFor(
      async () => {
        await expect(singleTrigger).toHaveTextContent("Select single date & time");
        await expect(canvas.getByTestId("dt-single-output")).toHaveTextContent("empty");
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    // 3. DateTimeRangePicker: select range 2026-06-10 ~ 2026-06-14, adjust Start Hours & End Hours, Confirm
    const rangeTrigger = canvas.getByRole("button", { name: /Window start.*Window end/ });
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
    await userEvent.click(june14Button!);

    const startHoursGroup = within(dialog!).getByRole("group", { name: "Start Hours" });
    const endMinutesGroup = within(dialog!).getByRole("group", { name: "End Minutes" });

    await userEvent.click(within(startHoursGroup).getByRole("button", { name: "09" }));
    await userEvent.click(within(endMinutesGroup).getByRole("button", { name: "30" }));

    await userEvent.click(within(dialog!).getByRole("button", { name: "Confirm" }));

    await waitFor(
      async () => {
        await expect(canvas.getByTestId("dt-range-output")).toHaveTextContent(
          "2026-06-10 09:00:00 ~ 2026-06-14 23:30:59",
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
