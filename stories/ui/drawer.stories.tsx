import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { StoryText } from "../story-i18n";

const meta = {
  title: "UI/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Drawer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button variant="outline" />}>
        <StoryText en="Open drawer" zh="打开抽屉" />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            <StoryText en="Deployment summary" zh="部署摘要" />
          </DrawerTitle>
          <DrawerDescription>
            <StoryText
              en="Review bundle sizes and edge routes before publishing to production."
              zh="在发布到生产环境前，请检查构建包体积与边缘路由配置。"
            />
          </DrawerDescription>
        </DrawerHeader>
        <div className="p-4 text-sm text-muted-foreground">
          <StoryText
            en="63 UI components verified with zero accessibility violations."
            zh="63 个 UI 组件已通过验证，零无障碍违规。"
          />
        </div>
        <DrawerFooter>
          <Button type="button">
            <StoryText en="Publish release" zh="发布版本" />
          </Button>
          <DrawerClose render={<Button variant="outline" />}>
            <StoryText en="Cancel" zh="取消" />
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

export const RightSide: Story = {
  render: () => (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button variant="outline" />}>
        <StoryText en="Open side drawer" zh="打开侧边抽屉" />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            <StoryText en="Activity feed" zh="动态记录" />
          </DrawerTitle>
          <DrawerDescription>
            <StoryText
              en="Recent registry builds and schema checks."
              zh="最近的注册表构建与架构检查。"
            />
          </DrawerDescription>
        </DrawerHeader>
        <div className="p-4 text-sm text-muted-foreground">
          <StoryText
            en="Build #428 completed cleanly in 1.4 seconds."
            zh="构建 #428 已顺利完成，耗时 1.4 秒。"
          />
        </div>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>
            <StoryText en="Close" zh="关闭" />
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Drawer showSwipeHandle>
      <DrawerTrigger render={<Button />}>
        <StoryText en="Inspect drawer" zh="检查抽屉" />
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>
            <StoryText en="Workspace presets" zh="工作区预设" />
          </DrawerTitle>
          <DrawerDescription>
            <StoryText
              en="Adjust layout density and motion tokens for this preview session."
              zh="为当前预览会话调整布局密度与动效令牌。"
            />
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>
            <StoryText en="Dismiss" zh="关闭" />
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Inspect drawer" });
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        const dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(
          within(dialog).getByRole("heading", { name: "Workspace presets" }),
        ).toBeVisible();
        await expect(
          within(dialog).getByText(
            "Adjust layout density and motion tokens for this preview session.",
          ),
        ).toBeVisible();
      },
      { timeout: 3000 },
    );

    const dismissButton = body.getByRole("button", { name: "Dismiss" });
    await userEvent.click(dismissButton);

    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
