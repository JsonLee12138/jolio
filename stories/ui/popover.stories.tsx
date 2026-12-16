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
import { StoryText } from "../story-i18n";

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
      <PopoverTrigger render={<Button variant="outline" />}>
        <StoryText en="Open popover" zh="打开弹出框" />
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>
            <StoryText en="Grid settings" zh="网格设置" />
          </PopoverTitle>
          <PopoverDescription>
            <StoryText
              en="Configure column gutters and snap tolerances."
              zh="配置列间距与吸附容差。"
            />
          </PopoverDescription>
        </PopoverHeader>
        <div className="grid gap-2 text-sm">
          <div className="flex items-center justify-between">
            <span>
              <StoryText en="Columns" zh="列数" />
            </span>
            <span className="font-medium">12</span>
          </div>
          <div className="flex items-center justify-between">
            <span>
              <StoryText en="Gutter" zh="间距" />
            </span>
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
      <PopoverTrigger render={<Button />}>
        <StoryText en="Share link" zh="分享链接" />
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>
            <StoryText en="Share workspace" zh="分享工作区" />
          </PopoverTitle>
          <PopoverDescription>
            <StoryText
              en="Anyone with this preview URL can inspect component stories."
              zh="任何拥有此预览链接的人都可以查看组件示例。"
            />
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
