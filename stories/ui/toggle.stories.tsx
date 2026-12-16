import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bold, Italic, Underline } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Toggle } from "@/components/ui/toggle";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Toggle",
  component: Toggle,
  tags: ["autodocs"],
  args: {
    variant: "default",
    size: "default",
    disabled: false,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "outline"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
  },
} satisfies Meta<typeof Toggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultToggle(args) {
    const { text } = useStoryLocale();

    return (
      <Toggle aria-label={text("Toggle bold", "切换粗体")} {...args}>
        <Bold />
      </Toggle>
    );
  },
};

export const Variants: Story = {
  render: function ToggleVariants() {
    const { text } = useStoryLocale();

    return (
      <div className="flex items-center gap-3">
        <Toggle variant="default" aria-label={text("Toggle bold", "切换粗体")}>
          <Bold />
        </Toggle>
        <Toggle variant="outline" aria-label={text("Toggle italic", "切换斜体")}>
          <Italic />
        </Toggle>
      </div>
    );
  },
};

export const Sizes: Story = {
  render: function ToggleSizes() {
    const { text } = useStoryLocale();

    return (
      <div className="flex items-center gap-3">
        <Toggle size="sm" variant="outline" aria-label={text("Small bold toggle", "小号粗体开关")}>
          <Bold />
        </Toggle>
        <Toggle
          size="default"
          variant="outline"
          aria-label={text("Default bold toggle", "默认粗体开关")}
        >
          <Bold />
        </Toggle>
        <Toggle size="lg" variant="outline" aria-label={text("Large bold toggle", "大号粗体开关")}>
          <Bold />
        </Toggle>
      </div>
    );
  },
};

export const WithText: Story = {
  render: () => (
    <Toggle variant="outline">
      <Italic data-icon="inline-start" />
      <StoryText en="Italic" zh="斜体" />
    </Toggle>
  ),
};

export const Disabled: Story = {
  render: function DisabledToggle() {
    const { text } = useStoryLocale();

    return (
      <Toggle disabled variant="outline" aria-label={text("Toggle underline", "切换下划线")}>
        <Underline />
      </Toggle>
    );
  },
};

export const Interactive: Story = {
  args: {
    variant: "outline",
    onPressedChange: fn(),
  },
  render: function InteractiveToggle(args) {
    const { text } = useStoryLocale();

    return (
      <Toggle aria-label={text("Toggle underline", "切换下划线")} {...args}>
        <Underline />
      </Toggle>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("button", { name: "Toggle underline" });

    await expect(toggle).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(args.onPressedChange).toHaveBeenCalledTimes(1);

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(args.onPressedChange).toHaveBeenCalledTimes(2);
  },
};
