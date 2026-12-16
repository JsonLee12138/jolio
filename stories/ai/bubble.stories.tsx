import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThumbsUpIcon } from "lucide-react";
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "@/components/ai/bubble";
import { Button } from "@/components/ui/button";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "AI/Bubble",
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
        <StoryText
          en="All 63 registry components are ready for Storybook 10 verification."
          zh="全部 63 个注册表组件已就绪，可进行 Storybook 10 验证。"
        />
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
            <StoryText en="Variant: " zh="变体：" />
            <span className="font-medium">{variant}</span>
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
        <BubbleContent>
          <StoryText
            en="Can you summarize the Storybook setup?"
            zh="能总结一下 Storybook 的配置吗？"
          />
        </BubbleContent>
      </Bubble>
      <Bubble variant="default" align="end">
        <BubbleContent>
          <StoryText
            en="Sure! Stories live under packages/jolio/stories/ui with strict axe-core and Vitest play checks."
            zh="当然！故事文件位于 packages/jolio/stories/ui，并配有严格的 axe-core 与 Vitest play 检查。"
          />
        </BubbleContent>
      </Bubble>
    </BubbleGroup>
  ),
};

function BubbleWithReactionsDemo() {
  const { text } = useStoryLocale();

  return (
    <div className="py-4">
      <Bubble variant="secondary" className="mb-4">
        <BubbleContent>
          <StoryText
            en="Shipped the updated component stories for Slice 3."
            zh="已发布 Slice 3 更新后的组件故事。"
          />
        </BubbleContent>
        <BubbleReactions side="bottom" align="end">
          <Button
            variant="ghost"
            size="xs"
            aria-label={text("Like message, 3 likes", "点赞消息，3 个赞")}
          >
            <ThumbsUpIcon className="size-3.5" />
            <span>3</span>
          </Button>
        </BubbleReactions>
      </Bubble>
    </div>
  );
}

export const WithReactions: Story = {
  render: () => <BubbleWithReactionsDemo />,
};
