import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const meta = {
  title: "UI/Switch",
  component: Switch,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Switch id="switch-airplane" />
      <Label htmlFor="switch-airplane">Airplane mode</Label>
    </div>
  ),
};

export const SizesAndStates: Story = {
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Switch id="switch-sm" size="sm" defaultChecked />
        <Label htmlFor="switch-sm">Compact switch (checked)</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-default" size="default" defaultChecked />
        <Label htmlFor="switch-default">Default switch (checked)</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-disabled" disabled />
        <Label htmlFor="switch-disabled">Disabled switch</Label>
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
        <Switch id="switch-interactive" {...args} />
        <Label htmlFor="switch-interactive">Auto-sync registry</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="switch-locked" disabled />
        <Label htmlFor="switch-locked">Managed by policy</Label>
      </div>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole("switch", { name: "Auto-sync registry" });
    const locked = canvas.getByRole("switch", { name: "Managed by policy" });

    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(1);

    toggle.focus();
    await userEvent.keyboard(" ");
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expect(args.onCheckedChange).toHaveBeenCalledTimes(2);

    await expect(locked).toHaveAttribute("aria-disabled", "true");
  },
};
