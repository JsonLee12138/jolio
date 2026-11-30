import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { DatePicker, DateRangePicker } from "@/components/ui/date-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

const calendarLabels = {
  labelDayButton: (date: Date, modifiers: { today?: boolean; selected?: boolean }) => {
    let label = date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    if (modifiers.today) label = `Today, ${label}`;
    if (modifiers.selected) label = `${label}, selected`;
    return label;
  },
};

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
  render: () => (
    <DatePicker
      placeholder="Pick an event date"
      calendarProps={{
        defaultMonth: new Date(2026, 5, 1),
        labels: calendarLabels,
      }}
    />
  ),
};

export const WithField: Story = {
  render: () => (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="release-date">Release date</FieldLabel>
      <DatePicker
        id="release-date"
        defaultDate={new Date(2026, 5, 15)}
        calendarProps={{
          defaultMonth: new Date(2026, 5, 1),
          labels: calendarLabels,
        }}
      />
      <FieldDescription>Choose the target release window for this registry build.</FieldDescription>
    </Field>
  ),
};

export const Range: Story = {
  render: () => (
    <DateRangePicker
      defaultRange={{
        from: new Date(2026, 5, 8),
        to: new Date(2026, 5, 14),
      }}
      numberOfMonths={2}
      calendarProps={{
        defaultMonth: new Date(2026, 5, 1),
        labels: calendarLabels,
      }}
    />
  ),
};

export const Interactive: Story = {
  render: () => (
    <DatePicker
      placeholder="Select scheduled date"
      calendarProps={{
        defaultMonth: new Date(2026, 5, 1),
        showOutsideDays: false,
        labels: calendarLabels,
      }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Select scheduled date" });
    await expect(trigger).toHaveTextContent("Select scheduled date");
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(trigger);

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
        await expect(trigger).toHaveTextContent(/June 18.*2026/);
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );
  },
};
