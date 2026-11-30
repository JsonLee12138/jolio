import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

const meta = {
  title: "UI/Spinner",
  component: Spinner,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Spinner />,
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner className="size-3" aria-label="Loading small" />
      <Spinner className="size-4" aria-label="Loading default" />
      <Spinner className="size-6" aria-label="Loading medium" />
      <Spinner className="size-8" aria-label="Loading large" />
    </div>
  ),
};

export const InButton: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button disabled>
        <Spinner aria-hidden="true" />
        Saving changes
      </Button>
      <Button variant="outline" disabled>
        <Spinner aria-hidden="true" />
        Syncing
      </Button>
    </div>
  ),
};
