import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckCircle2Icon, ClockIcon, GitCommitHorizontalIcon } from "lucide-react";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";

const meta = {
  title: "UI/Marker",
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
        Registry synced ·{" "}
        <a href="#details" onClick={(e) => e.preventDefault()}>
          View manifest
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
        <MarkerContent>Default timeline marker</MarkerContent>
      </Marker>

      <Marker variant="separator">
        <MarkerIcon>
          <ClockIcon />
        </MarkerIcon>
        <MarkerContent>Today · 14:30</MarkerContent>
      </Marker>

      <Marker variant="border">
        <MarkerIcon>
          <CheckCircle2Icon />
        </MarkerIcon>
        <MarkerContent>Section border marker</MarkerContent>
      </Marker>
    </div>
  ),
};
