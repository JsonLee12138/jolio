import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { StoryText } from "../story-i18n";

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
      <ProgressLabel>
        <StoryText en="Uploading assets" zh="正在上传资源" />
      </ProgressLabel>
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
      <ProgressLabel>
        <StoryText en="Registry synced" zh="Registry 已同步" />
      </ProgressLabel>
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
      <ProgressLabel>
        <StoryText en="Checking dependencies" zh="正在检查依赖" />
      </ProgressLabel>
      <ProgressValue />
    </Progress>
  ),
};
