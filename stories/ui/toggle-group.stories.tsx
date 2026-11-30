import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from "lucide-react";
import { expect, fn, userEvent, within } from "storybook/test";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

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
  render: (args) => (
    <ToggleGroup defaultValue={["left"]} aria-label="Text alignment" {...args}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <AlignLeft />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <AlignCenter />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <AlignRight />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Multiple: Story = {
  render: () => (
    <ToggleGroup
      multiple
      variant="outline"
      spacing={0}
      defaultValue={["bold", "italic"]}
      aria-label="Text formatting"
    >
      <ToggleGroupItem value="bold" aria-label="Toggle bold">
        <Bold />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Toggle italic">
        <Italic />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Toggle underline">
        <Underline />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Vertical: Story = {
  render: () => (
    <ToggleGroup
      orientation="vertical"
      variant="outline"
      defaultValue={["center"]}
      aria-label="Vertical alignment"
    >
      <ToggleGroupItem value="left" aria-label="Align left">
        <AlignLeft />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <AlignCenter />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <AlignRight />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Interactive: Story = {
  args: {
    multiple: true,
    variant: "outline",
    onValueChange: fn(),
  },
  render: (args) => (
    <ToggleGroup aria-label="Formatting options" {...args}>
      <ToggleGroupItem value="bold" aria-label="Bold">
        <Bold />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <Italic />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">
        <Underline />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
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
