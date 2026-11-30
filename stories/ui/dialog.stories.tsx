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
      <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit workspace profile</DialogTitle>
          <DialogDescription>
            Update the display name and visibility settings for your Jolio workspace.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <Button type="button">Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>Launch settings</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Motion preferences</DialogTitle>
          <DialogDescription>
            Configure Animate UI spring physics and reduced-motion behavior for this session.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Dismiss</DialogClose>
          <Button type="button">Apply</Button>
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
