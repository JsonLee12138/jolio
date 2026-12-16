import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDays } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { StoryText, useStoryLocale } from "../story-i18n";

const AVATAR_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#18181b"/><text x="32" y="40" text-anchor="middle" fill="#fafafa" font-family="sans-serif" font-size="22" font-weight="600">JL</text></svg>',
  );

const meta = {
  title: "UI/HoverCard",
  component: HoverCard,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof HoverCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultHoverCard() {
    const { text } = useStoryLocale();

    return (
      <HoverCard>
        <HoverCardTrigger render={<Button variant="link" />}>@jolio-ui</HoverCardTrigger>
        <HoverCardContent className="w-80">
          <div className="flex justify-between gap-4">
            <Avatar>
              <AvatarImage src={AVATAR_DATA_URI} alt={text("Jolio UI avatar", "Jolio UI 头像")} />
              <AvatarFallback>JL</AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <h4 className="text-sm font-semibold">@jolio-ui</h4>
              <p className="text-sm text-muted-foreground">
                <StoryText
                  en="Base UI primitives paired with Animate UI motion physics."
                  zh="基于 Base UI 原语与 Animate UI 动效物理特性构建。"
                />
              </p>
              <div className="flex items-center pt-1 text-xs text-muted-foreground">
                <CalendarDays className="mr-1.5 size-3.5" aria-hidden="true" />
                <StoryText en="Updated November 2026" zh="更新于 2026 年 11 月" />
              </div>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    );
  },
};

export const Interactive: Story = {
  render: () => (
    <HoverCard>
      <HoverCardTrigger delay={0} closeDelay={0} render={<Button variant="link" />}>
        <StoryText en="Preview registry info" zh="预览 Registry 信息" />
      </HoverCardTrigger>
      <HoverCardContent className="w-72">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold">
            <StoryText en="Mode A Registry" zh="Mode A 源码注册表" />
          </h4>
          <p className="text-sm text-muted-foreground">
            <StoryText
              en="Unbundled TypeScript components synced directly into consumer apps."
              zh="直接同步到消费应用中的无打包 TypeScript 组件。"
            />
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Preview registry info" });
    await expect(
      body.queryByText("Unbundled TypeScript components synced directly into consumer apps."),
    ).not.toBeInTheDocument();

    await userEvent.hover(trigger);

    await waitFor(
      async () => {
        await expect(body.getByText("Mode A Registry")).toBeVisible();
        await expect(
          body.getByText("Unbundled TypeScript components synced directly into consumer apps."),
        ).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.unhover(trigger);

    await waitFor(
      async () => {
        await expect(body.queryByText("Mode A Registry")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
