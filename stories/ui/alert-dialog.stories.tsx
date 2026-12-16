import type { Meta, StoryObj } from "@storybook/react-vite";
import { Trash2 } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { StoryText } from "../story-i18n";

const meta = {
  title: "UI/AlertDialog",
  component: AlertDialog,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof AlertDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <StoryText en="Revoke API key" zh="吊销 API 密钥" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            <StoryText en="Revoke production key?" zh="确认吊销生产密钥？" />
          </AlertDialogTitle>
          <AlertDialogDescription>
            <StoryText
              en="This action cannot be undone. Services authenticating with this key will immediately lose access."
              zh="此操作无法撤销。使用该密钥进行身份验证的服务将立即失去访问权限。"
            />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <StoryText en="Cancel" zh="取消" />
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive">
            <StoryText en="Revoke key" zh="吊销密钥" />
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

export const WithMedia: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        <StoryText en="Delete project" zh="删除项目" />
      </AlertDialogTrigger>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogMedia>
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>
            <StoryText en="Delete workspace?" zh="确认删除工作区？" />
          </AlertDialogTitle>
          <AlertDialogDescription>
            <StoryText
              en="All registry drafts and preview deployments will be permanently removed."
              zh="所有注册表草稿和预览部署将被永久删除。"
            />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <StoryText en="Keep" zh="保留" />
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive">
            <StoryText en="Delete" zh="删除" />
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
};

export const Interactive: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <StoryText en="Delete archive" zh="删除归档" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            <StoryText en="Confirm permanent deletion" zh="确认永久删除" />
          </AlertDialogTitle>
          <AlertDialogDescription>
            <StoryText
              en="Deleted snapshots cannot be recovered from workspace history."
              zh="已删除的快照无法从工作区历史记录中恢复。"
            />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>
            <StoryText en="Cancel" zh="取消" />
          </AlertDialogCancel>
          <AlertDialogAction variant="destructive">
            <StoryText en="Confirm delete" zh="确认删除" />
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Delete archive" });
    await expect(body.queryByRole("alertdialog")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        const dialog = body.getByRole("alertdialog");
        await expect(dialog).toBeVisible();
        await expect(
          within(dialog).getByRole("heading", { name: "Confirm permanent deletion" }),
        ).toBeVisible();
        await expect(
          within(dialog).getByText("Deleted snapshots cannot be recovered from workspace history."),
        ).toBeVisible();
      },
      { timeout: 3000 },
    );

    const cancelButton = body.getByRole("button", { name: "Cancel" });
    await userEvent.click(cancelButton);

    await waitFor(
      async () => {
        await expect(body.queryByRole("alertdialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
