import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { DateRange } from "react-day-picker";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Calendar } from "@/components/ui/calendar";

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
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 5, 10));

  return (
    <div className="flex flex-col items-start gap-3">
      <Calendar
        mode="single"
        defaultMonth={new Date(2026, 5, 1)}
        selected={date}
        onSelect={setDate}
        labels={calendarLabels}
        className="rounded-lg border"
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        Selected: {date ? date.toDateString() : "None"}
      </p>
    </div>
  );
}

export const Default: Story = {
  render: () => <SingleCalendarDemo />,
};

function RangeCalendarDemo() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 5, 8),
    to: new Date(2026, 5, 14),
  });

  return (
    <Calendar
      mode="range"
      defaultMonth={new Date(2026, 5, 1)}
      selected={range}
      onSelect={setRange}
      numberOfMonths={2}
      labels={calendarLabels}
      className="rounded-lg border"
    />
  );
}

export const RangeSelection: Story = {
  render: () => <RangeCalendarDemo />,
};

function InteractiveCalendarDemo() {
  const [selected, setSelected] = React.useState<Date | undefined>(new Date(2026, 5, 10));

  return (
    <div className="flex flex-col items-start gap-3">
      <Calendar
        mode="single"
        defaultMonth={new Date(2026, 5, 1)}
        showOutsideDays={false}
        selected={selected}
        onSelect={setSelected}
        labels={calendarLabels}
        className="rounded-lg border"
      />
      <p data-testid="selected-date" className="text-sm text-muted-foreground" aria-live="polite">
        {selected ? `Selected day: ${selected.getDate()}` : "No day selected"}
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
  },
};
