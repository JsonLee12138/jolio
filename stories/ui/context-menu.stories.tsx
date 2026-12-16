import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { StoryText } from "../story-i18n";

function ContextMenuDemo() {
  const [showBookmarks, setShowBookmarks] = useState(true);
  const [assignee, setAssignee] = useState("pedro");

  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-36 w-72 items-center justify-center rounded-lg border border-dashed text-sm font-medium text-foreground">
        <StoryText en="Right-click anywhere in this area" zh="在此区域任意位置右键点击" />
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuGroup>
          <ContextMenuLabel>
            <StoryText en="Navigation" zh="导航" />
          </ContextMenuLabel>
          <ContextMenuItem>
            <StoryText en="Back" zh="后退" />
            <ContextMenuShortcut>⌘[</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem disabled>
            <StoryText en="Forward" zh="前进" />
            <ContextMenuShortcut>⌘]</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <StoryText en="Reload" zh="重新加载" />
            <ContextMenuShortcut>⌘R</ContextMenuShortcut>
          </ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>
            <StoryText en="View" zh="视图" />
          </ContextMenuLabel>
          <ContextMenuCheckboxItem checked={showBookmarks} onCheckedChange={setShowBookmarks}>
            <StoryText en="Show Bookmarks Bar" zh="显示书签栏" />
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>
            <StoryText en="Reviewer" zh="审核人" />
          </ContextMenuLabel>
          <ContextMenuRadioGroup value={assignee} onValueChange={setAssignee}>
            <ContextMenuRadioItem value="pedro">Pedro Duarte</ContextMenuRadioItem>
            <ContextMenuRadioItem value="colm">Colm Tuite</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger>
            <StoryText en="More Tools" zh="更多工具" />
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-44">
            <ContextMenuItem>
              <StoryText en="Save Page As..." zh="网页另存为..." />
            </ContextMenuItem>
            <ContextMenuItem>
              <StoryText en="Developer Tools" zh="开发者工具" />
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
}

const meta = {
  title: "UI/ContextMenu",
  component: ContextMenu,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ContextMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <ContextMenuDemo />,
};

export const Interactive: Story = {
  render: () => <ContextMenuDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const target = canvas.getByText("Right-click anywhere in this area");
    await expect(body.queryByRole("menu")).not.toBeInTheDocument();

    await userEvent.pointer({ keys: "[MouseRight]", target });

    await waitFor(
      async () => {
        const menu = body.getByRole("menu");
        await expect(menu).toBeVisible();
        await expect(within(menu).getByText("Navigation")).toBeVisible();
        await expect(within(menu).getByText("Back")).toBeVisible();
        await expect(within(menu).getByText("Show Bookmarks Bar")).toBeVisible();
      },
      { timeout: 3000 },
    );

    const reloadItem = body.getByRole("menuitem", { name: /Reload/i });
    await userEvent.click(reloadItem);

    await waitFor(
      async () => {
        await expect(body.queryByRole("menu")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
