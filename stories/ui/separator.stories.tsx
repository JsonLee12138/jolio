import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "@/components/ui/separator";

const meta = {
  title: "UI/Separator",
  component: Separator,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="max-w-sm space-y-4">
      <div className="space-y-1">
        <h4 className="text-sm leading-none font-medium">Jolio UI Primitives</h4>
        <p className="text-sm text-muted-foreground">
          Base UI and Animate UI source-distributed components.
        </p>
      </div>
      <Separator />
      <div className="flex h-5 items-center gap-4 text-sm">
        <span>Docs</span>
        <Separator orientation="vertical" />
        <span>Registry</span>
        <Separator orientation="vertical" />
        <span>Storybook</span>
      </div>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="flex h-6 items-center gap-4 text-sm">
      <span>Build</span>
      <Separator orientation="vertical" />
      <span>Check</span>
      <Separator orientation="vertical" />
      <span>Test</span>
    </div>
  ),
};
