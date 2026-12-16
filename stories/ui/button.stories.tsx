import type { Meta, StoryObj } from "@storybook/react-vite";
import { Plus, XIcon } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Button",
  component: Button,
  tags: ["autodocs"],
  args: {
    children: "Button",
    variant: "default",
    size: "default",
    disabled: false,
  },
  parameters: {
    a11y: {
      test: "error",
    },
    docs: {
      description: {
        component:
          "Accessible button primitive built on `@base-ui/react/button` with 7 visual variants: `default`, `outline`, `secondary`, `ghost`, `destructive`, `link`, and `plain` (transparent background with muted-to-foreground highlight on hover/focus, ideal for embedded clear/close icons and inline toolbar actions).",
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
