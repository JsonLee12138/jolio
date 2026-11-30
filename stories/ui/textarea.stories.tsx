import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const meta = {
  title: "UI/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  args: {
    placeholder: "Write release notes...",
    disabled: false,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="textarea-notes">Workspace notes</Label>
      <Textarea id="textarea-notes" {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="textarea-disabled">Archived summary</Label>
      <Textarea
        id="textarea-disabled"
        disabled
        defaultValue="This release summary is locked and read-only."
      />
    </div>
  ),
};

export const Invalid: Story = {
  render: () => (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="textarea-invalid">Rejection reason</Label>
      <Textarea
        id="textarea-invalid"
        aria-invalid={true}
        aria-describedby="textarea-invalid-hint"
        placeholder="Explain why this change needs revisions..."
      />
      <p id="textarea-invalid-hint" className="text-xs text-destructive">
        Please enter at least 10 characters.
      </p>
    </div>
  ),
};

export const Interactive: Story = {
  args: {
    onChange: fn(),
  },
  render: (args) => (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor="textarea-interactive">Feedback</Label>
      <Textarea id="textarea-interactive" placeholder="Share feedback..." {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByLabelText("Feedback");

    await expect(textarea).toHaveValue("");
    await userEvent.type(textarea, "Smooth keyboard focus and spacing.");
    await expect(textarea).toHaveValue("Smooth keyboard focus and spacing.");
    await expect(args.onChange).toHaveBeenCalled();
  },
};
