import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Toaster, createToastManager } from "@/components/ui/toast";
import { StoryText, useStoryLocale } from "../story-i18n";

function IsolatedToastDemo({
  variant = "default",
  viewportClassName,
}: {
  variant?: "default" | "variants";
  viewportClassName?: string;
}) {
  const { text } = useStoryLocale();
  const [manager] = useState(() => createToastManager());

  return (
    <Toaster toastManager={manager} viewportClassName={viewportClassName}>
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
  render: () => <IsolatedToastDemo viewportClassName="z-[120]" />,
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument;
    const canvas = within(canvasElement);
    const body = within(doc.body);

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

    const viewport = doc.querySelector('[data-slot="toast-viewport"]');
    await expect(viewport).not.toBeNull();
    await expect(getComputedStyle(viewport!).zIndex).toBe("120");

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

function ToastAboveDialogDemo() {
  const { text } = useStoryLocale();
  const [manager] = useState(() => createToastManager());

  return (
    <Toaster toastManager={manager}>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          <StoryText en="Open dialog" zh="打开弹窗" />
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              <StoryText en="Profile settings" zh="个人设置" />
            </DialogTitle>
            <DialogDescription>
              <StoryText
                en="Trigger a notification while this dialog is open."
                zh="在弹窗打开时触发一条通知。"
              />
            </DialogDescription>
          </DialogHeader>
          <Button
            type="button"
            onClick={() =>
              manager.add({
                title: text("Changes saved", "更改已保存"),
                description: text("Your profile was updated.", "您的个人资料已更新。"),
                type: "success",
                timeout: 0,
              })
            }
          >
            <StoryText en="Save changes" zh="保存更改" />
          </Button>
        </DialogContent>
      </Dialog>
    </Toaster>
  );
}

export const AboveDialog: Story = {
  render: () => <ToastAboveDialogDemo />,
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument;
    const canvas = within(canvasElement);
    const body = within(doc.body);

    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));

    await waitFor(
      async () => {
        const dialog = body.getByRole("dialog", { name: "Profile settings" });
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );

    const dialog = body.getByRole("dialog", { name: "Profile settings" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Save changes" }));

    await waitFor(
      async () => {
        const toastDialog = body.getByRole("dialog", { name: "Changes saved" });
        await expect(toastDialog).toBeVisible();

        const viewport = doc.querySelector('[data-slot="toast-viewport"]');
        const overlay = doc.querySelector('[data-slot="dialog-overlay"]');
        await expect(viewport).not.toBeNull();
        await expect(overlay).not.toBeNull();

        const viewportZ = Number(getComputedStyle(viewport!).zIndex);
        const overlayZ = Number(getComputedStyle(overlay!).zIndex);
        await expect(viewportZ).toBe(100);
        await expect(viewportZ).toBeGreaterThan(overlayZ);

        const rect = toastDialog.getBoundingClientRect();
        const hitEl = doc.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        await expect(hitEl).not.toBeNull();
        await expect(toastDialog.contains(hitEl)).toBe(true);
      },
      { timeout: 3000 },
    );

    const toastDialog = body.getByRole("dialog", { name: "Changes saved" });
    await userEvent.hover(toastDialog);

    const closeButton = await body.findByRole("button", { name: "Close toast" });
    await userEvent.click(closeButton);

    await waitFor(
      async () => {
        await expect(body.queryByText("Changes saved")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    await expect(body.getByRole("dialog", { name: "Profile settings" })).toBeVisible();
  },
};
