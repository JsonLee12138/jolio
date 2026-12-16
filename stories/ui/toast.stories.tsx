import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import { Toaster, createToastManager } from "@/components/ui/toast";
import { StoryText, useStoryLocale } from "../story-i18n";

function IsolatedToastDemo({ variant = "default" }: { variant?: "default" | "variants" }) {
  const { text } = useStoryLocale();
  const [manager] = useState(() => createToastManager());

  return (
    <Toaster toastManager={manager}>
      {variant === "default" ? (
        <Button
          variant="outline"
          onClick={() =>
            manager.add({
              title: text("Deployment queued", "部署已加入队列"),
              description: text(
                "Registry artifacts are building cleanly.",
                "Registry 产物正在顺利构建。",
              ),
              type: "success",
              timeout: 0,
            })
          }
        >
          <StoryText en="Show toast" zh="显示通知" />
        </Button>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: text("Saved", "已保存"),
                description: text("Workspace settings updated.", "工作区设置已更新。"),
                type: "success",
              })
            }
          >
            <StoryText en="Success" zh="成功" />
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: text("Update available", "发现新版本"),
                description: text("A newer Base UI release is ready.", "Base UI 新版本已就绪。"),
                type: "info",
              })
            }
          >
            <StoryText en="Info" zh="信息" />
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: text("Rate limit near", "接近速率限制"),
                description: text(
                  "85% of monthly requests consumed.",
                  "已消耗本月 85% 的请求配额。",
                ),
                type: "warning",
              })
            }
          >
            <StoryText en="Warning" zh="警告" />
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: text("Publish failed", "发布失败"),
                description: text(
                  "Check registry credentials and retry.",
                  "请检查 Registry 凭证后重试。",
                ),
                type: "error",
              })
            }
          >
            <StoryText en="Error" zh="错误" />
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              manager.add({
                title: text("Draft archived", "草稿已归档"),
                description: text(
                  "You can restore it within 30 days.",
                  "您可以在 30 天内恢复该草稿。",
                ),
                actionProps: {
                  children: text("Undo", "撤销"),
                },
              })
            }
          >
            <StoryText en="With action" zh="带操作" />
          </Button>
        </div>
      )}
    </Toaster>
  );
}

const meta = {
  title: "UI/Toast",
  component: Toaster,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Toaster>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <IsolatedToastDemo />,
};

export const Variants: Story = {
  render: () => <IsolatedToastDemo variant="variants" />,
};

export const Interactive: Story = {
  render: () => <IsolatedToastDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Show toast" });
    await expect(body.queryByText("Deployment queued")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        await expect(body.getByText("Deployment queued")).toBeVisible();
        await expect(body.getByText("Registry artifacts are building cleanly.")).toBeVisible();
      },
      { timeout: 3000 },
    );

    const toastDialog = body.getByRole("dialog", { name: "Deployment queued" });
    await userEvent.hover(toastDialog);

    const closeButton = await body.findByRole("button", { name: "Close toast" });
    await userEvent.click(closeButton);

    await waitFor(
      async () => {
        await expect(body.queryByText("Deployment queued")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
