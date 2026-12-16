import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StoryText } from "../story-i18n";

const meta = {
  title: "UI/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

const triggerClassName = "text-foreground/80 data-active:text-foreground";

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="account" className="max-w-md">
      <TabsList>
        <TabsTrigger value="account" className={triggerClassName}>
          <StoryText en="Account" zh="账户" />
        </TabsTrigger>
        <TabsTrigger value="password" className={triggerClassName}>
          <StoryText en="Password" zh="密码" />
        </TabsTrigger>
        <TabsTrigger value="notifications" className={triggerClassName}>
          <StoryText en="Notifications" zh="通知" />
        </TabsTrigger>
      </TabsList>
      <TabsContent value="account" className="rounded-lg border p-4">
        <StoryText
          en="Manage your workspace display name, handle, and public avatar."
          zh="管理您的工作区显示名称、标识和公开头像。"
        />
      </TabsContent>
      <TabsContent value="password" className="rounded-lg border p-4">
        <StoryText
          en="Rotate your signing keys and update two-factor recovery codes."
          zh="轮换签名密钥并更新双因素恢复代码。"
        />
      </TabsContent>
      <TabsContent value="notifications" className="rounded-lg border p-4">
        <StoryText
          en="Choose which registry release events trigger email summaries."
          zh="选择哪些 Registry 发布事件触发邮件摘要通知。"
        />
      </TabsContent>
    </Tabs>
  ),
};

export const LineVariant: Story = {
  render: () => (
    <Tabs defaultValue="overview" className="max-w-md">
      <TabsList variant="line">
        <TabsTrigger value="overview" className={triggerClassName}>
          <StoryText en="Overview" zh="概览" />
        </TabsTrigger>
        <TabsTrigger value="tokens" className={triggerClassName}>
          <StoryText en="Tokens" zh="设计令牌" />
        </TabsTrigger>
        <TabsTrigger value="changelog" className={triggerClassName}>
          <StoryText en="Changelog" zh="更新日志" />
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="pt-3">
        <StoryText
          en="Line-variant tabs pair a subtle underline indicator with transparent triggers."
          zh="线条样式选项卡将精细的下划线指示器与透明触发器搭配使用。"
        />
      </TabsContent>
      <TabsContent value="tokens" className="pt-3">
        <StoryText
          en="Design tokens map directly to CSS custom properties in globals.css."
          zh="设计令牌直接映射到 globals.css 中的 CSS 自定义属性。"
        />
      </TabsContent>
      <TabsContent value="changelog" className="pt-3">
        <StoryText
          en="All 63 base-nova UI components follow Storybook 10 CSF3 conventions."
          zh="全部 63 个 base-nova UI 组件均遵循 Storybook 10 CSF3 规范。"
        />
      </TabsContent>
    </Tabs>
  ),
};

export const Vertical: Story = {
  render: () => (
    <Tabs defaultValue="general" orientation="vertical" className="max-w-lg">
      <TabsList className="w-36">
        <TabsTrigger value="general" className={triggerClassName}>
          <StoryText en="General" zh="常规" />
        </TabsTrigger>
        <TabsTrigger value="appearance" className={triggerClassName}>
          <StoryText en="Appearance" zh="外观" />
        </TabsTrigger>
        <TabsTrigger value="security" className={triggerClassName}>
          <StoryText en="Security" zh="安全" />
        </TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="rounded-lg border p-4">
        <StoryText
          en="Configure project metadata, default locale, and workspace region."
          zh="配置项目元数据、默认语言环境与工作区区域。"
        />
      </TabsContent>
      <TabsContent value="appearance" className="rounded-lg border p-4">
        <StoryText
          en="Switch between light and dark palettes and adjust border radius."
          zh="在浅色与深色色板间切换并调整圆角大小。"
        />
      </TabsContent>
      <TabsContent value="security" className="rounded-lg border p-4">
        <StoryText
          en="Review active sessions and configure SAML single sign-on."
          zh="查看活动会话并配置 SAML 单点登录。"
        />
      </TabsContent>
    </Tabs>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Tabs defaultValue="preview" className="max-w-md">
      <TabsList>
        <TabsTrigger value="preview" className={triggerClassName}>
          <StoryText en="Preview" zh="预览" />
        </TabsTrigger>
        <TabsTrigger value="code" className={triggerClassName}>
          <StoryText en="Code" zh="代码" />
        </TabsTrigger>
      </TabsList>
      <TabsContent value="preview" className="rounded-lg border p-4">
        <StoryText en="Rendered component preview surface." zh="已渲染的组件预览面板。" />
      </TabsContent>
      <TabsContent value="code" className="rounded-lg border p-4">
        <StoryText
          en="Source snippet for copying into your registry app."
          zh="可复制到您的应用中的源码片段。"
        />
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const previewTab = canvas.getByRole("tab", { name: "Preview" });
    const codeTab = canvas.getByRole("tab", { name: "Code" });

    await expect(previewTab).toHaveAttribute("aria-selected", "true");
    await expect(canvas.getByText("Rendered component preview surface.")).toBeVisible();

    await userEvent.click(codeTab);

    await waitFor(
      async () => {
        await expect(codeTab).toHaveAttribute("aria-selected", "true");
        const panel = canvas.getByRole("tabpanel");
        await expect(panel).toHaveTextContent("Source snippet for copying into your registry app.");
        await expect(getComputedStyle(panel).opacity).toBe("1");
        const activePanels = canvasElement.querySelectorAll('[data-slot="tabs-content"]');

        for (const node of activePanels) {
          if (node !== panel) {
            await expect(getComputedStyle(node).opacity).toBe("0");
          }
        }
      },
      { timeout: 3000 },
    );
  },
};
