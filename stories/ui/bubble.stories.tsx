import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThumbsUpIcon } from "lucide-react";
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";

const meta = {
  title: "UI/Bubble",
  component: Bubble,
  tags: ["autodocs"],
  args: {
    variant: "default",
    align: "start",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"],
    },
    align: {
      control: "select",
      options: ["start", "end"],
    },
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Bubble>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Bubble {...args}>
      <BubbleContent>
        All 63 registry components are ready for Storybook 10 verification.
      </BubbleContent>
    </Bubble>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex max-w-lg flex-col gap-3">
      {(
        ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"] as const
      ).map((variant) => (
        <Bubble key={variant} variant={variant}>
          <BubbleContent>
            Variant: <span className="font-medium">{variant}</span>
          </BubbleContent>
        </Bubble>
      ))}
    </div>
  ),
};

export const GroupAlignment: Story = {
  render: () => (
    <BubbleGroup className="max-w-md">
      <Bubble variant="muted" align="start">
        <BubbleContent>Can you summarize the Storybook setup?</BubbleContent>
      </Bubble>
      <Bubble variant="default" align="end">
        <BubbleContent>
          Sure! Stories live under packages/jolio/stories/ui with strict axe-core and Vitest play
          checks.
        </BubbleContent>
      </Bubble>
    </BubbleGroup>
  ),
};

export const WithReactions: Story = {
  render: () => (
    <div className="py-4">
      <Bubble variant="secondary" className="mb-4">
        <BubbleContent>Shipped the updated component stories for Slice 3.</BubbleContent>
        <BubbleReactions side="bottom" align="end">
          <Button variant="ghost" size="xs" aria-label="Like message, 3 likes">
            <ThumbsUpIcon className="size-3.5" />
            <span>3</span>
          </Button>
        </BubbleReactions>
      </Bubble>
    </div>
  ),
};
