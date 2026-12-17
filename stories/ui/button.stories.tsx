import { XIcon as AnimatedXIcon } from "@animateicons/react/lucide";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, SearchIcon, XIcon } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import { useAnimatedIcon } from "@/hooks/use-animated-icon";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Button",
  component: Button,
  tags: ["autodocs"],
  args: {
    children: "Button",
    variant: "default",
    size: "default",
    radius: "default",
    disabled: false,
  },
  parameters: {
    a11y: {
      test: "error",
    },
    docs: {
      description: {
        component:
          'Accessible button primitive built on `@base-ui/react/button` with 7 visual variants: `default`, `outline` (translucent frosted glass with a smooth 0% to 100% perimeter border sweep on hover), `secondary`, `ghost`, `destructive`, `link` (left-to-right 0% to 100% underline animation on hover/focus), and `plain` (transparent background with muted-to-foreground highlight on hover/focus, or hover icon animation without hover color shift while preserving press color feedback when paired with `data-animated-hover="true"`, ideal for embedded clear/close icons and inline toolbar actions), plus `radius` (`default`, `full`, `none`) and built-in `loading` state support.',
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "outline", "ghost", "destructive", "link", "plain"],
    },
    size: {
      control: "select",
      options: ["xs", "sm", "default", "lg", "icon-xs", "icon-sm", "icon", "icon-lg"],
    },
    radius: {
      control: "select",
      options: ["default", "full", "none"],
    },
    disabled: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Save changes",
  },
  render: function DefaultStory(args) {
    const { localizeArg } = useStoryLocale();

    return <Button {...args}>{localizeArg(args.children, "Save changes", "保存更改")}</Button>;
  },
};

export const AllVariants: Story = {
  render: function AllVariantsStory() {
    const { text } = useStoryLocale();
    const animatedCloseIcon = useAnimatedIcon();

    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="default">
          <StoryText en="Default" zh="默认" />
        </Button>
        <Button variant="secondary">
          <StoryText en="Secondary" zh="次要" />
        </Button>
        <Button variant="outline">
          <StoryText en="Outline" zh="描边" />
        </Button>
        <Button variant="ghost">
          <StoryText en="Ghost" zh="幽灵" />
        </Button>
        <Button variant="destructive">
          <StoryText en="Destructive" zh="危险" />
        </Button>
        <Button variant="link">
          <StoryText en="Link" zh="链接" />
        </Button>
        <Button variant="plain">
          <StoryText en="Plain" zh="朴素" />
        </Button>
        <Button variant="plain" size="icon-xs" aria-label={text("Clear filter", "清除筛选")}>
          <XIcon aria-hidden="true" />
        </Button>
        <Button
          variant="plain"
          size="icon-sm"
          aria-label={text("Close dialog", "关闭弹窗")}
          {...animatedCloseIcon.triggerProps}
        >
          <AnimatedXIcon {...animatedCloseIcon.iconProps} size={16} />
        </Button>
      </div>
    );
  },
};

export const Sizes: Story = {
  render: function SizesStory() {
    const { text } = useStoryLocale();

    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm">
          <StoryText en="Small" zh="小号" />
        </Button>
        <Button size="default">
          <StoryText en="Default" zh="默认" />
        </Button>
        <Button size="lg">
          <StoryText en="Large" zh="大号" />
        </Button>
        <Button size="icon" aria-label={text("Add item", "添加项目")}>
          <Plus />
        </Button>
      </div>
    );
  },
};

export const Disabled: Story = {
  args: {
    children: "Unavailable",
    disabled: true,
  },
  render: function DisabledStory(args) {
    const { localizeArg } = useStoryLocale();

    return <Button {...args}>{localizeArg(args.children, "Unavailable", "不可用")}</Button>;
  },
};

const RADIUS_SHOWCASE_ITEMS = [
  { radius: "default", en: "Default", zh: "默认圆角" },
  { radius: "full", en: "Full", zh: "全圆角" },
  { radius: "none", en: "None", zh: "无圆角" },
] as const;

export const Radius: Story = {
  render: function RadiusStory() {
    const { text } = useStoryLocale();

    return (
      <div className="flex flex-col gap-3 rounded-xl bg-gradient-to-r from-muted/60 via-accent/60 to-muted/60 p-4">
        {RADIUS_SHOWCASE_ITEMS.map(({ radius, en, zh }) => (
          <div key={radius} className="flex flex-wrap items-center gap-2.5">
            <span className="w-16 text-xs font-medium text-muted-foreground">
              <StoryText en={en} zh={zh} />
            </span>
            <Button variant="default" radius={radius}>
              <StoryText en="Default" zh="默认" />
            </Button>
            <Button variant="secondary" radius={radius}>
              <StoryText en="Secondary" zh="次要" />
            </Button>
            <Button variant="outline" radius={radius}>
              <StoryText en="Outline" zh="描边" />
            </Button>
            <Button variant="ghost" radius={radius}>
              <StoryText en="Ghost" zh="幽灵" />
            </Button>
            <Button variant="destructive" radius={radius}>
              <StoryText en="Destructive" zh="危险" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              radius={radius}
              aria-label={text(`${en} icon button`, `${zh}图标按钮`)}
            >
              <Plus aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const defaultOutline = canvasElement.querySelector(
      '[data-slot="button"][data-radius="default"]',
    );

    const fullButtons = canvasElement.querySelectorAll('[data-slot="button"][data-radius="full"]');
    const noneButtons = canvasElement.querySelectorAll('[data-slot="button"][data-radius="none"]');

    await expect(defaultOutline).not.toBeNull();
    await expect(fullButtons.length).toBeGreaterThanOrEqual(6);
    await expect(noneButtons.length).toBeGreaterThanOrEqual(6);

    for (const button of fullButtons) {
      await expect(button).toHaveClass("rounded-full");
    }

    for (const button of noneButtons) {
      await expect(button).toHaveClass("rounded-none");
    }
  },
};

const OUTLINE_STROKE_OPTIONS = [
  {
    key: "original",
    en: "1. Original border (reference)",
    zh: "1. 原有边框色（参考）",
    className: "[--outline-stroke:var(--_outline-base)]",
  },
  {
    key: "deeper",
    en: "2. Slightly deeper 20% (new default)",
    zh: "2. 略微加深 20%（新默认）",
    className: "",
  },
  {
    key: "comet",
    en: "3. Comet head (neutral)",
    zh: "3. 彗星光头（中性）",
    className:
      "[--outline-head-size:56deg] [--outline-head:color-mix(in_oklch,var(--border)_50%,var(--foreground)_50%)] dark:[--outline-head:color-mix(in_oklch,var(--input)_40%,var(--foreground)_60%)]",
  },
  {
    key: "comet-primary",
    en: "4. Comet head (primary)",
    zh: "4. 彗星光头（主题色）",
    className:
      "[--outline-head-size:56deg] [--outline-head:color-mix(in_oklch,var(--primary)_75%,transparent)]",
  },
] as const;

export const OutlineHover: Story = {
  render: function OutlineHoverStory() {
    const { text } = useStoryLocale();

    return (
      <div className="flex flex-col gap-4">
        {[
          { surfaceKey: "plain", className: "border bg-background p-4 rounded-xl" },
          {
            surfaceKey: "tinted",
            className: "rounded-xl bg-gradient-to-r from-muted/70 via-accent/70 to-muted/70 p-4",
          },
        ].map((surface) => (
          <div key={surface.surfaceKey} className={surface.className}>
            <div className="flex flex-wrap items-center gap-4">
              {OUTLINE_STROKE_OPTIONS.map((option) => (
                <div key={option.key} className="flex items-center gap-2">
                  <Button variant="outline" className={option.className}>
                    <StoryText en={option.en} zh={option.zh} />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    radius="full"
                    className={option.className}
                    aria-label={text(`Preview ${option.en} icon`, `预览 ${option.zh} 图标按钮`)}
                  >
                    <Plus aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  },
};

export const Loading: Story = {
  args: {
    onClick: fn(),
  },
  render: function LoadingStory(args) {
    const { text } = useStoryLocale();

    return (
      <div className="flex flex-wrap items-center gap-3">
        <Button loading onClick={args.onClick}>
          <StoryText en="Save changes" zh="保存更改" />
        </Button>
        <Button variant="outline" loading loadingText={text("Saving...", "保存中...")}>
          <StoryText en="Save changes" zh="保存更改" />
        </Button>
        <Button variant="secondary" loading>
          <SearchIcon data-icon="inline-start" aria-hidden="true" />
          <StoryText en="Searching" zh="搜索中" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          loading
          aria-label={text("Loading action", "加载操作")}
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const loadingBtn = canvas.getByRole("button", { name: "Save changes" });

    await expect(loadingBtn).toBeDisabled();
    await expect(loadingBtn).toHaveAttribute("aria-busy", "true");
    await expect(loadingBtn).toHaveAttribute("data-loading", "true");
    loadingBtn.click();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Interactive: Story = {
  args: {
    onClick: fn(),
  },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      <Button {...args}>
        <StoryText en="Submit action" zh="提交操作" />
      </Button>
      <Button disabled onClick={args.onClick}>
        <StoryText en="Locked action" zh="锁定操作" />
      </Button>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const activeButton = canvas.getByRole("button", { name: "Submit action" });
    const disabledButton = canvas.getByRole("button", { name: "Locked action" });

    await userEvent.click(activeButton);
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    activeButton.focus();
    await userEvent.keyboard("{Enter}");
    await expect(args.onClick).toHaveBeenCalledTimes(2);

    await userEvent.keyboard(" ");
    await expect(args.onClick).toHaveBeenCalledTimes(3);

    await expect(disabledButton).toBeDisabled();
    disabledButton.click();
    await expect(args.onClick).toHaveBeenCalledTimes(3);
  },
};
