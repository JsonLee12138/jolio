import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckCircle2Icon, ClockIcon, GitCommitHorizontalIcon } from "lucide-react";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ai/marker";
import { StoryText } from "../story-i18n";

const meta = {
  title: "AI/Marker",
  component: Marker,
  tags: ["autodocs"],
  args: {
    variant: "default",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "separator", "border"],
    },
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Marker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Marker {...args} className="max-w-md">
      <MarkerIcon>
        <CheckCircle2Icon />
      </MarkerIcon>
      <MarkerContent>
        <StoryText en="Registry synced · " zh="注册表已同步 · " />
        <a href="#details" onClick={(e) => e.preventDefault()}>
          <StoryText en="View manifest" zh="查看清单" />
        </a>
      </MarkerContent>
    </Marker>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-5">
      <Marker variant="default">
        <MarkerIcon>
          <GitCommitHorizontalIcon />
        </MarkerIcon>
        <MarkerContent>
          <StoryText en="Default timeline marker" zh="默认时间线标记" />
        </MarkerContent>
      </Marker>

      <Marker variant="separator">
        <MarkerIcon>
          <ClockIcon />
        </MarkerIcon>
        <MarkerContent>
          <StoryText en="Today · 14:30" zh="今天 · 14:30" />
        </MarkerContent>
      </Marker>

      <Marker variant="border">
        <MarkerIcon>
          <CheckCircle2Icon />
        </MarkerIcon>
        <MarkerContent>
          <StoryText en="Section border marker" zh="区块边框标记" />
        </MarkerContent>
      </Marker>
    </div>
  ),
};
