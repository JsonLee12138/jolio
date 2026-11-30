import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const meta = {
  title: "UI/Input",
  component: Input,
  tags: ["autodocs"],
  args: {
    type: "text",
    placeholder: "Enter value...",
    disabled: false,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    type: "email",
    placeholder: "you@example.com",
  },
  render: (args) => (
    <div className="w-full max-w-xs space-y-1.5">
      <Label htmlFor="input-default">Email address</Label>
      <Input id="input-default" {...args} />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="input-filled">Workspace name</Label>
        <Input id="input-filled" defaultValue="jolio-ui" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="input-invalid">Invalid input</Label>
        <Input id="input-invalid" defaultValue="bad@" aria-invalid="true" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="input-disabled">Disabled input</Label>
        <Input id="input-disabled" defaultValue="Read only" disabled />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="input-file">Attachment</Label>
        <Input id="input-file" type="file" />
      </div>
    </div>
  ),
};

export const Interactive: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-1.5">
      <Label htmlFor="input-interactive">Repository name</Label>
      <Input id="input-interactive" placeholder="v-esm-single" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Repository name" });

    await expect(input).toHaveValue("");
    await userEvent.type(input, "jolio-kit");
    await expect(input).toHaveValue("jolio-kit");
  },
};
