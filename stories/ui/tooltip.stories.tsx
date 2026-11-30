import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const meta = {
  title: "UI/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>Hover for details</TooltipTrigger>
        <TooltipContent>
          <span>Add item to library</span>
          <Kbd>K</Kbd>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
};

export const Placements: Story = {
  render: () => (
    <TooltipProvider>
      <div className="flex flex-wrap items-center gap-3 py-6">
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <Tooltip key={side}>
            <TooltipTrigger render={<Button variant="outline" className="capitalize" />}>
              {side}
            </TooltipTrigger>
            <TooltipContent side={side}>Tooltip on {side}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  ),
};

export const Interactive: Story = {
  render: () => (
    <TooltipProvider delay={0}>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="More info" />}>
          <Info />
        </TooltipTrigger>
        <TooltipContent>View keyboard shortcuts</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "More info" });
    await expect(body.queryByText("View keyboard shortcuts")).not.toBeInTheDocument();

    await userEvent.hover(trigger);

    await waitFor(
      async () => {
        await expect(body.getByText("View keyboard shortcuts")).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.unhover(trigger);

    await waitFor(
      async () => {
        await expect(body.queryByText("View keyboard shortcuts")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
