import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertCircle, Terminal } from "lucide-react";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { StoryText } from "../story-i18n";

const meta = {
  title: "UI/Alert",
  component: Alert,
  tags: ["autodocs"],
  args: {
    variant: "default",
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "destructive"],
    },
  },
} satisfies Meta<typeof Alert>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Alert className="max-w-lg" {...args}>
      <Terminal />
      <AlertTitle>
        <StoryText en="Registry build ready" zh="注册表构建就绪" />
      </AlertTitle>
      <AlertDescription>
        <StoryText
          en="All 63 UI primitives compiled cleanly into static JSON artifacts."
          zh="全部 63 个 UI 原语已无误编译为静态 JSON 产物。"
        />
      </AlertDescription>
    </Alert>
  ),
};

export const Destructive: Story = {
  render: () => (
    <Alert variant="destructive" className="max-w-lg">
      <AlertCircle />
      <AlertTitle>
        <StoryText en="Token expired" zh="令牌已过期" />
      </AlertTitle>
      <AlertDescription>
        <StoryText
          en="Your session credentials could not be verified. Sign in again to publish changes."
          zh="无法验证您的会话凭据，请重新登录后再发布更改。"
        />
      </AlertDescription>
    </Alert>
  ),
};

export const WithAction: Story = {
  render: () => (
    <Alert className="max-w-lg">
      <Terminal />
      <AlertTitle>
        <StoryText en="New release available" zh="发现新版本" />
      </AlertTitle>
      <AlertDescription>
        <StoryText
          en="Version 2.4.0 adds updated Base UI dialog positioning and motion presets."
          zh="2.4.0 版本新增了升级后的 Base UI 对话框定位与动效预设。"
        />
      </AlertDescription>
      <AlertAction>
        <Button variant="outline" size="xs">
          <StoryText en="Review" zh="查看" />
        </Button>
      </AlertAction>
    </Alert>
  ),
};
