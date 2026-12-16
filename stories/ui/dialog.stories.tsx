import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { StoryText } from "../story-i18n";

const meta = {
  title: "UI/Dialog",
  component: Dialog,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Dialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        <StoryText en="Open dialog" zh="打开对话框" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            <StoryText en="Edit workspace profile" zh="编辑工作区资料" />
          </DialogTitle>
          <DialogDescription>
            <StoryText
              en="Update the display name and visibility settings for your Jolio workspace."
              zh="更新您的 Jolio 工作区显示名称和可见性设置。"
            />
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            <StoryText en="Cancel" zh="取消" />
          </DialogClose>
          <Button type="button">
            <StoryText en="Save changes" zh="保存更改" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <StoryText en="Launch settings" zh="打开设置" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            <StoryText en="Motion preferences" zh="动效偏好设置" />
          </DialogTitle>
          <DialogDescription>
            <StoryText
              en="Configure Animate UI spring physics and reduced-motion behavior for this session."
              zh="配置当前会话的 Animate UI 弹簧物理参数与减弱动效行为。"
            />
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            <StoryText en="Dismiss" zh="关闭" />
          </DialogClose>
          <Button type="button">
            <StoryText en="Apply" zh="应用" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Launch settings" });
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        const dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(
          within(dialog).getByRole("heading", { name: "Motion preferences" }),
        ).toBeVisible();
        await expect(
          within(dialog).getByText(
            "Configure Animate UI spring physics and reduced-motion behavior for this session.",
          ),
        ).toBeVisible();
      },
      { timeout: 3000 },
    );

    const closeButton = body.getByRole("button", { name: "Close" });
    await userEvent.click(closeButton);

    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
