import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { StoryText, useStoryLocale } from "../story-i18n";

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
  render: function SpinnerSizes() {
    const { text } = useStoryLocale();

    return (
      <div className="flex items-center gap-4">
        <Spinner className="size-3" aria-label={text("Loading small", "小尺寸加载中")} />
        <Spinner className="size-4" aria-label={text("Loading default", "默认尺寸加载中")} />
        <Spinner className="size-6" aria-label={text("Loading medium", "中尺寸加载中")} />
        <Spinner className="size-8" aria-label={text("Loading large", "大尺寸加载中")} />
      </div>
    );
  },
};

export const InButton: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button disabled>
        <Spinner aria-hidden="true" />
        <StoryText en="Saving changes" zh="正在保存更改" />
      </Button>
      <Button variant="outline" disabled>
        <Spinner aria-hidden="true" />
        <StoryText en="Syncing" zh="同步中" />
      </Button>
    </div>
  ),
};
