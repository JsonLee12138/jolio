import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AlertCircleIcon,
  CheckIcon,
  CircleDashedIcon,
  Loader2Icon,
  TerminalIcon,
} from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

const meta = {
  title: "UI/Trace",
  component: Trace,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Trace>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Trace className="max-w-lg">
      <TraceLine>
        <TraceIcon>
          <CheckIcon />
        </TraceIcon>
        <TraceTitle>Synced 63 registry components</TraceTitle>
        <TraceDescription className="text-muted-foreground">0.4s</TraceDescription>
      </TraceLine>

      <TraceLine status="running">
        <TraceIcon>
          <Loader2Icon className="animate-spin" />
        </TraceIcon>
        <TraceTitle>Running Chromium accessibility audit</TraceTitle>
        <TraceDescription className="text-muted-foreground">1.8s</TraceDescription>
      </TraceLine>

      <TraceLine
        status="pending"
        className="data-[status=pending]:text-foreground/75 data-[status=pending]:opacity-100"
      >
        <TraceIcon>
          <CircleDashedIcon />
        </TraceIcon>
        <TraceTitle>Build static Storybook catalog</TraceTitle>
        <TraceDescription className="text-muted-foreground">Queued</TraceDescription>
      </TraceLine>

      <TraceLine status="error">
        <TraceIcon>
          <AlertCircleIcon />
        </TraceIcon>
        <TraceTitle>Missing accessible name on icon button</TraceTitle>
        <TraceDescription className="text-destructive">Failed</TraceDescription>
      </TraceLine>
    </Trace>
  ),
};

function TraceCollapsibleDemo() {
  const [open, setOpen] = React.useState(false);

  return (
    <Trace className="max-w-lg">
      <TraceCollapsible open={open} onOpenChange={setOpen}>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon>
              <TerminalIcon />
            </TraceIcon>
            <TraceTitle>Inspected Base UI &amp; Animate UI exports</TraceTitle>
            <TraceDescription className="text-muted-foreground">12 files</TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="text-sm text-foreground/80">
          Verified Pagination, Sidebar, Tabs, Avatar, Calendar, Carousel, Chart, Empty, Item, Kbd,
          Table, Attachment, Bubble, CodeBlock, Marker, Message, MessageScroller, Questionnaire, and
          Trace exports.
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}

export const Interactive: Story = {
  render: () => <TraceCollapsibleDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: /Inspected Base UI/i });
    const panelText =
      "Verified Pagination, Sidebar, Tabs, Avatar, Calendar, Carousel, Chart, Empty, Item, Kbd, Table, Attachment, Bubble, CodeBlock, Marker, Message, MessageScroller, Questionnaire, and Trace exports.";

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText(panelText)).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await expect(canvas.getByText(panelText)).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(canvas.queryByText(panelText)).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
