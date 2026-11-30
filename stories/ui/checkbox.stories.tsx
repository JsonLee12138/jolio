import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const meta = {
  title: "UI/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Checkbox id="terms-default" />
      <Label htmlFor="terms-default">Accept terms and conditions</Label>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Checkbox id="cb-unchecked" />
        <Label htmlFor="cb-unchecked">Unchecked option</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-checked" defaultChecked />
        <Label htmlFor="cb-checked">Checked by default</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-indeterminate" indeterminate />
        <Label htmlFor="cb-indeterminate">Indeterminate selection</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-invalid" aria-invalid="true" />
        <Label htmlFor="cb-invalid">Invalid selection</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-disabled" disabled />
        <Label htmlFor="cb-disabled">Disabled option</Label>
      </div>
    </div>
  ),
};

export const Interactive: Story = {
  args: {
    onCheckedChange: fn(),
  },
  render: (args) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Checkbox id="cb-interactive" {...args} />
        <Label htmlFor="cb-interactive">Email release notes</Label>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id="cb-locked" disabled />
        <Label htmlFor="cb-locked">Locked policy</Label>
      </div>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByRole("checkbox", { name: "Email release notes" });
    const locked = canvas.getByRole("checkbox", { name: "Locked policy" });

    await expect(checkbox).toHaveAttribute("aria-checked", "false");
    await userEvent.click(checkbox);
    await expect(checkbox).toHaveAttribute("aria-checked", "true");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);

    checkbox.focus();
    await userEvent.keyboard(" ");
    await expect(checkbox).toHaveAttribute("aria-checked", "false");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2);

    await expect(locked).toHaveAttribute("aria-disabled", "true");
  },
};
