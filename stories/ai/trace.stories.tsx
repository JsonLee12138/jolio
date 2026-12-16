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
} from "@/components/ai/trace";
import { StoryText } from "../story-i18n";

const meta = {
  title: "AI/Trace",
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
        <TraceTitle>
          <StoryText en="Synced 63 registry components" zh="已同步 63 个注册表组件" />
        </TraceTitle>
        <TraceDescription className="text-muted-foreground">0.4s</TraceDescription>
      </TraceLine>

      <TraceLine status="running">
        <TraceIcon>
          <Loader2Icon className="animate-spin" />
        </TraceIcon>
        <TraceTitle>
          <StoryText en="Running Chromium accessibility audit" zh="正在运行 Chromium 无障碍审计" />
        </TraceTitle>
        <TraceDescription className="text-muted-foreground">1.8s</TraceDescription>
      </TraceLine>

      <TraceLine
        status="pending"
        className="data-[status=pending]:text-foreground/75 data-[status=pending]:opacity-100"
      >
        <TraceIcon>
          <CircleDashedIcon />
        </TraceIcon>
        <TraceTitle>
          <StoryText en="Build static Storybook catalog" zh="构建静态 Storybook 目录" />
        </TraceTitle>
        <TraceDescription className="text-muted-foreground">
          <StoryText en="Queued" zh="排队中" />
        </TraceDescription>
      </TraceLine>

      <TraceLine status="error">
        <TraceIcon>
          <AlertCircleIcon />
        </TraceIcon>
        <TraceTitle>
          <StoryText en="Missing accessible name on icon button" zh="图标按钮缺少无障碍名称" />
        </TraceTitle>
        <TraceDescription className="text-destructive">
          <StoryText en="Failed" zh="失败" />
        </TraceDescription>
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
            <TraceTitle>
              <StoryText
                en="Inspected Base UI & Animate UI exports"
                zh="已检查 Base UI 与 Animate UI 导出"
              />
            </TraceTitle>
            <TraceDescription className="text-muted-foreground">
              <StoryText en="12 files" zh="12 个文件" />
            </TraceDescription>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="text-sm text-foreground/80">
          <StoryText
            en="Verified Pagination, Sidebar, Tabs, Avatar, Calendar, Carousel, Chart, Empty, Item, Kbd, Table, Attachment, Bubble, CodeBlock, Marker, Message, MessageScroller, Questionnaire, and Trace exports."
            zh="已验证 Pagination、Sidebar、Tabs、Avatar、Calendar、Carousel、Chart、Empty、Item、Kbd、Table、Attachment、Bubble、CodeBlock、Marker、Message、MessageScroller、Questionnaire 与 Trace 的导出。"
          />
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
