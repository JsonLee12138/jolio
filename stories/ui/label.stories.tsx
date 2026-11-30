import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const meta = {
  title: "UI/Label",
  component: Label,
  tags: ["autodocs"],
  args: {
    children: "Field label",
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="w-full max-w-xs space-y-1.5">
      <Label {...args} htmlFor="label-input-demo">
        Workspace handle
      </Label>
      <Input id="label-input-demo" placeholder="jolio-design" />
    </div>
  ),
};

export const WithCheckbox: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Checkbox id="label-checkbox-demo" defaultChecked />
      <Label htmlFor="label-checkbox-demo">Subscribe to changelog updates</Label>
    </div>
  ),
};

export const DisabledPeer: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-1.5">
      <Input id="label-disabled-peer" className="peer" defaultValue="Locked value" disabled />
      <Label htmlFor="label-disabled-peer">Locked field (peer-disabled)</Label>
    </div>
  ),
};
