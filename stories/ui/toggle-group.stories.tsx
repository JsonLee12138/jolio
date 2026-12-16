import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/ToggleGroup",
  component: ToggleGroup,
  tags: ["autodocs"],
  args: {
    variant: "outline",
    size: "default",
    spacing: 2,
    orientation: "horizontal",
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultToggleGroup(args) {
    const { text } = useStoryLocale();

    return (
      <ToggleGroup
        defaultValue={["left"]}
        aria-label={text("Text alignment", "文本对齐")}
        {...args}
      >
        <ToggleGroupItem value="left" aria-label={text("Align left", "左对齐")}>
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label={text("Align center", "居中对齐")}>
          <AlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label={text("Align right", "右对齐")}>
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>
    );
  },
};

export const Multiple: Story = {
  render: function MultipleToggleGroup() {
    const { text } = useStoryLocale();

    return (
      <ToggleGroup
        multiple
        variant="outline"
        spacing={0}
        defaultValue={["bold", "italic"]}
        aria-label={text("Text formatting", "文本格式")}
      >
        <ToggleGroupItem value="bold" aria-label={text("Toggle bold", "切换粗体")}>
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label={text("Toggle italic", "切换斜体")}>
          <Italic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label={text("Toggle underline", "切换下划线")}>
          <Underline />
        </ToggleGroupItem>
      </ToggleGroup>
    );
  },
};

export const Vertical: Story = {
  render: function VerticalToggleGroup() {
    const { text } = useStoryLocale();

    return (
      <ToggleGroup
        orientation="vertical"
        variant="outline"
        defaultValue={["center"]}
        aria-label={text("Vertical alignment", "垂直对齐")}
      >
        <ToggleGroupItem value="left" aria-label={text("Align left", "左对齐")}>
          <AlignLeft />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label={text("Align center", "居中对齐")}>
          <AlignCenter />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label={text("Align right", "右对齐")}>
          <AlignRight />
        </ToggleGroupItem>
      </ToggleGroup>
    );
  },
};

export const Interactive: Story = {
  args: {
    multiple: true,
    variant: "outline",
    onValueChange: fn(),
  },
  render: function InteractiveToggleGroup(args) {
    const { text } = useStoryLocale();

    return (
      <ToggleGroup aria-label={text("Formatting options", "格式选项")} {...args}>
        <ToggleGroupItem value="bold" aria-label={text("Bold", "粗体")}>
          <Bold />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label={text("Italic", "斜体")}>
          <Italic />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label={text("Underline", "下划线")}>
          <Underline />
        </ToggleGroupItem>
      </ToggleGroup>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const boldButton = canvas.getByRole("button", { name: "Bold" });
    const italicButton = canvas.getByRole("button", { name: "Italic" });

    await expect(boldButton).toHaveAttribute("aria-pressed", "false");
    await expect(italicButton).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(boldButton);
    await expect(boldButton).toHaveAttribute("aria-pressed", "true");
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);

    await userEvent.click(italicButton);
    await expect(boldButton).toHaveAttribute("aria-pressed", "true");
    await expect(italicButton).toHaveAttribute("aria-pressed", "true");
    await expect(args.onValueChange).toHaveBeenCalledTimes(2);

    await userEvent.click(boldButton);
    await expect(boldButton).toHaveAttribute("aria-pressed", "false");
    await expect(italicButton).toHaveAttribute("aria-pressed", "true");
    await expect(args.onValueChange).toHaveBeenCalledTimes(3);
  },
};
