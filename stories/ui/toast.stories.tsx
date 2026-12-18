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

const LONG_UNBROKEN_URL =
  "https://accounts.google.com/AccountChooser?Email=lijunsong2@gmail.com&continue=https://myaccount.google.com/security-checkup?rfn%3D127%26rfnc%3D1%26eid%3D565622465731122334455667788990011223344";

function LongDescriptionToastDemo() {
  const { text } = useStoryLocale();
  const [manager] = useState(() => createToastManager());

  return (
    <Toaster toastManager={manager}>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() =>
            manager.add({
              title: text("Link copied to clipboard", "链接已复制到剪贴板"),
              description: LONG_UNBROKEN_URL,
              type: "success",
              timeout: 0,
            })
          }
        >
          <StoryText en="Long URL (default 3 lines)" zh="超长链接（默认 3 行）" />
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            manager.add({
              title: text("Saved", "已保存"),
              description: text("Short notice.", "简短提示。"),
              type: "info",
              timeout: 0,
            })
          }
        >
          <StoryText en="Short description" zh="短文本描述" />
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            manager.add({
              title: text("Full URL", "完整链接"),
              description: LONG_UNBROKEN_URL,
              type: "info",
              timeout: 0,
              data: { maxLines: null },
            })
          }
        >
          <StoryText en="Long URL (unlimited)" zh="超长链接（不限行数）" />
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            manager.add({
              title: text("Compact URL", "两行链接"),
              description: LONG_UNBROKEN_URL,
              type: "warning",
              timeout: 0,
              data: { maxLines: 2 },
            })
          }
        >
          <StoryText en="Long URL (2 lines)" zh="超长链接（限制 2 行）" />
        </Button>
      </div>
    </Toaster>
  );
}

export const LongDescription: Story = {
  render: () => <LongDescriptionToastDemo />,
  play: async ({ canvasElement }) => {
    const doc = canvasElement.ownerDocument;
    const canvas = within(canvasElement);
    const body = within(doc.body);

    // 1. Default 3-line clamp on long unbroken URL
    await userEvent.click(canvas.getByRole("button", { name: "Long URL (default 3 lines)" }));

    await waitFor(
      async () => {
        await expect(body.getByRole("dialog", { name: "Link copied to clipboard" })).toBeVisible();
      },
      { timeout: 3000 },
    );

    const viewport = doc.querySelector('[data-slot="toast-viewport"]');
    const clampedDesc = doc.querySelector('[data-slot="toast-description"]');
    const closeEl1 = doc.querySelector('[data-slot="toast-close"]');
    await expect(viewport).not.toBeNull();
    await expect(clampedDesc).not.toBeNull();
    await expect(closeEl1).not.toBeNull();

    await waitFor(
      async () => {
        await expect(clampedDesc!.scrollWidth).toBeLessThanOrEqual(clampedDesc!.clientWidth + 1);
        await expect(clampedDesc!.scrollHeight).toBeGreaterThan(clampedDesc!.clientHeight + 1);
        await expect(clampedDesc!.getBoundingClientRect().right).toBeLessThanOrEqual(
          closeEl1!.getBoundingClientRect().left,
        );
      },
      { timeout: 3000 },
    );

    await userEvent.hover(clampedDesc!);

    await waitFor(
      async () => {
        const tooltipContent = doc.querySelector('[data-slot="tooltip-content"]');
        await expect(tooltipContent).not.toBeNull();
        await expect(tooltipContent!).toBeVisible();
        await expect(tooltipContent!.textContent).toContain(LONG_UNBROKEN_URL);

        const positioner = tooltipContent!.parentElement;
        await expect(positioner).not.toBeNull();
        await expect(Number(getComputedStyle(positioner!).zIndex)).toBeGreaterThan(
          Number(getComputedStyle(viewport!).zIndex),
        );
      },
      { timeout: 3000 },
    );

    await userEvent.unhover(clampedDesc!);

    await waitFor(
      async () => {
        await expect(doc.querySelector('[data-slot="tooltip-content"]')).toBeNull();
      },
      { timeout: 3000 },
    );

    await userEvent.hover(body.getByRole("dialog", { name: "Link copied to clipboard" }));
    await userEvent.click(await body.findByRole("button", { name: "Close toast" }));
    await waitFor(
      async () => {
        await expect(body.queryByText("Link copied to clipboard")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    // 2. Short description should not trigger tooltip
    await userEvent.click(canvas.getByRole("button", { name: "Short description" }));

    await waitFor(
      async () => {
        await expect(body.getByRole("dialog", { name: "Saved" })).toBeVisible();
      },
      { timeout: 3000 },
    );

    const shortDesc = doc.querySelector('[data-slot="toast-description"]');
    await expect(shortDesc).not.toBeNull();
    await expect(shortDesc!.scrollHeight).toBeLessThanOrEqual(shortDesc!.clientHeight + 1);

    await userEvent.hover(shortDesc!);
    await new Promise((resolve) => setTimeout(resolve, 350));
    await expect(doc.querySelector('[data-slot="tooltip-content"]')).toBeNull();

    await userEvent.hover(body.getByRole("dialog", { name: "Saved" }));
    await userEvent.click(await body.findByRole("button", { name: "Close toast" }));
    await waitFor(
      async () => {
        await expect(body.queryByText("Saved")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    // 3. Unlimited maxLines: null should wrap cleanly without clamping or tooltip
    await userEvent.click(canvas.getByRole("button", { name: "Long URL (unlimited)" }));

    await waitFor(
      async () => {
        await expect(body.getByRole("dialog", { name: "Full URL" })).toBeVisible();
      },
      { timeout: 3000 },
    );

    const unlimitedDesc = doc.querySelector('[data-slot="toast-description"]');
    const closeEl3 = doc.querySelector('[data-slot="toast-close"]');
    await expect(unlimitedDesc).not.toBeNull();
    await expect(closeEl3).not.toBeNull();

    await waitFor(
      async () => {
        await expect(unlimitedDesc!.scrollWidth).toBeLessThanOrEqual(
          unlimitedDesc!.clientWidth + 1,
        );
        await expect(unlimitedDesc!.scrollHeight).toBeLessThanOrEqual(
          unlimitedDesc!.clientHeight + 1,
        );
        await expect(unlimitedDesc!.getBoundingClientRect().right).toBeLessThanOrEqual(
          closeEl3!.getBoundingClientRect().left,
        );
      },
      { timeout: 3000 },
    );

    await userEvent.hover(unlimitedDesc!);
    await new Promise((resolve) => setTimeout(resolve, 350));
    await expect(doc.querySelector('[data-slot="tooltip-content"]')).toBeNull();

    await userEvent.hover(body.getByRole("dialog", { name: "Full URL" }));
    await userEvent.click(await body.findByRole("button", { name: "Close toast" }));
    await waitFor(
      async () => {
        await expect(body.queryByText("Full URL")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
