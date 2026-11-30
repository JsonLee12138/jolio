import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bold, Italic, Underline } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { Toggle } from "@/components/ui/toggle";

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
  render: (args) => (
    <Toggle aria-label="Toggle bold" {...args}>
      <Bold />
    </Toggle>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Toggle variant="default" aria-label="Toggle bold">
        <Bold />
      </Toggle>
      <Toggle variant="outline" aria-label="Toggle italic">
        <Italic />
      </Toggle>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Toggle size="sm" variant="outline" aria-label="Small bold toggle">
        <Bold />
      </Toggle>
      <Toggle size="default" variant="outline" aria-label="Default bold toggle">
        <Bold />
      </Toggle>
      <Toggle size="lg" variant="outline" aria-label="Large bold toggle">
        <Bold />
      </Toggle>
    </div>
  ),
};

export const WithText: Story = {
  render: () => (
    <Toggle variant="outline">
      <Italic data-icon="inline-start" />
      Italic
    </Toggle>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Toggle disabled variant="outline" aria-label="Toggle underline">
      <Underline />
    </Toggle>
  ),
};

export const Interactive: Story = {
  args: {
    variant: "outline",
    onPressedChange: fn(),
  },
  render: (args) => (
    <Toggle aria-label="Toggle underline" {...args}>
      <Underline />
    </Toggle>
  ),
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
