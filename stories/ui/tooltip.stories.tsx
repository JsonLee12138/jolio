import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { StoryText, useStoryLocale } from "../story-i18n";

interface TooltipSideOption {
  side: "top" | "right" | "bottom" | "left";
  zhLabel: string;
}

const TOOLTIP_SIDES: ReadonlyArray<TooltipSideOption> = [
  { side: "top", zhLabel: "顶部" },
  { side: "right", zhLabel: "右侧" },
  { side: "bottom", zhLabel: "底部" },
  { side: "left", zhLabel: "左侧" },
];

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
        <TooltipTrigger render={<Button variant="outline" />}>
          <StoryText en="Hover for details" zh="悬停查看详情" />
        </TooltipTrigger>
        <TooltipContent>
          <span>
            <StoryText en="Add item to library" zh="添加到组件库" />
          </span>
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
        {TOOLTIP_SIDES.map(({ side, zhLabel }) => (
          <Tooltip key={side}>
            <TooltipTrigger render={<Button variant="outline" className="capitalize" />}>
              <StoryText en={side} zh={zhLabel} />
            </TooltipTrigger>
            <TooltipContent side={side}>
              <StoryText en={`Tooltip on ${side}`} zh={`位于${zhLabel}的提示`} />
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  ),
};

export const Interactive: Story = {
  render: function InteractiveTooltip() {
    const { text } = useStoryLocale();

    return (
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant="outline" size="icon" aria-label={text("More info", "更多信息")} />
            }
          >
            <Info />
          </TooltipTrigger>
          <TooltipContent>
            <StoryText en="View keyboard shortcuts" zh="查看键盘快捷键" />
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  },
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
