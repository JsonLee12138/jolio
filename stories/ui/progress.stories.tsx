import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";

const meta = {
  title: "UI/Progress",
  component: Progress,
  tags: ["autodocs"],
  args: {
    value: 60,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    value: 60,
  },
  render: (args) => (
    <Progress className="w-72" {...args}>
      <ProgressLabel>Uploading assets</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const progressbar = canvas.getByRole("progressbar", { name: "Uploading assets" });
    await expect(progressbar).toHaveAttribute("aria-valuenow", "60");
  },
};

export const Complete: Story = {
  args: {
    value: 100,
  },
  render: (args) => (
    <Progress className="w-72" {...args}>
      <ProgressLabel>Registry synced</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};

export const Indeterminate: Story = {
  args: {
    value: null,
  },
  render: (args) => (
    <Progress className="w-72" {...args}>
      <ProgressLabel>Checking dependencies</ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};
