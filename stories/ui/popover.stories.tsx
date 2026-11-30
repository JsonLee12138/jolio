import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

const meta = {
  title: "UI/Popover",
  component: Popover,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Open popover</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Grid settings</PopoverTitle>
          <PopoverDescription>Configure column gutters and snap tolerances.</PopoverDescription>
        </PopoverHeader>
        <div className="grid gap-2 text-sm">
          <div className="flex items-center justify-between">
            <span>Columns</span>
            <span className="font-medium">12</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Gutter</span>
            <span className="font-medium">16px</span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  ),
};

export const Interactive: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button />}>Share link</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Share workspace</PopoverTitle>
          <PopoverDescription>
            Anyone with this preview URL can inspect component stories.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Share link" });
    await expect(body.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        const dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
        await expect(within(dialog).getByText("Share workspace")).toBeVisible();
        await expect(
          within(dialog).getByText("Anyone with this preview URL can inspect component stories."),
        ).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.keyboard("{Escape}");

    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
