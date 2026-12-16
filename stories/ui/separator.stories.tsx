import type { Meta, StoryObj } from "@storybook/react-vite";
import { Separator } from "@/components/ui/separator";
import { StoryText } from "../story-i18n";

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
        <h4 className="text-sm leading-none font-medium">
          <StoryText en="Jolio UI Primitives" zh="Jolio UI 原语" />
        </h4>
        <p className="text-sm text-muted-foreground">
          <StoryText
            en="Base UI and Animate UI source-distributed components."
            zh="基于 Base UI 与 Animate UI 的源码分发组件。"
          />
        </p>
      </div>
      <Separator />
      <div className="flex h-5 items-center gap-4 text-sm">
        <span>
          <StoryText en="Docs" zh="文档" />
        </span>
        <Separator orientation="vertical" />
        <span>
          <StoryText en="Registry" zh="注册表" />
        </span>
        <Separator orientation="vertical" />
        <span>Storybook</span>
      </div>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="flex h-6 items-center gap-4 text-sm">
      <span>
        <StoryText en="Build" zh="构建" />
      </span>
      <Separator orientation="vertical" />
      <span>
        <StoryText en="Check" zh="检查" />
      </span>
      <Separator orientation="vertical" />
      <span>
        <StoryText en="Test" zh="测试" />
      </span>
    </div>
  ),
};
