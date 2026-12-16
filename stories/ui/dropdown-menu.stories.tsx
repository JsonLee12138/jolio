import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LogOut, Settings, User } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StoryText } from "../story-i18n";

function DropdownMenuDemo() {
  const [showStatusBar, setShowStatusBar] = useState(true);
  const [position, setPosition] = useState("bottom");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        <StoryText en="Open menu" zh="打开菜单" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <StoryText en="My Account" zh="我的账户" />
          </DropdownMenuLabel>
          <DropdownMenuItem>
            <User />
            <StoryText en="Profile" zh="个人资料" />
            <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Settings />
            <StoryText en="Settings" zh="设置" />
            <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <StoryText en="Appearance" zh="外观" />
          </DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={showStatusBar} onCheckedChange={setShowStatusBar}>
            <StoryText en="Status Bar" zh="状态栏" />
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <StoryText en="Panel Position" zh="面板位置" />
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup value={position} onValueChange={setPosition}>
            <DropdownMenuRadioItem value="top">
              <StoryText en="Top" zh="顶部" />
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="bottom">
              <StoryText en="Bottom" zh="底部" />
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="right">
              <StoryText en="Right" zh="右侧" />
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <StoryText en="Invite users" zh="邀请成员" />
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>
              <StoryText en="Email" zh="邮件邀请" />
            </DropdownMenuItem>
            <DropdownMenuItem>
              <StoryText en="Copy invite link" zh="复制邀请链接" />
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <LogOut />
          <StoryText en="Log out" zh="退出登录" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const meta = {
  title: "UI/DropdownMenu",
  component: DropdownMenu,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof DropdownMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <DropdownMenuDemo />,
};

export const Interactive: Story = {
  render: () => <DropdownMenuDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Open menu" });
    await expect(body.queryByRole("menu")).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        const menu = body.getByRole("menu");
        await expect(menu).toBeVisible();
        await expect(within(menu).getByText("My Account")).toBeVisible();
        await expect(within(menu).getByRole("menuitem", { name: /Profile/i })).toBeVisible();
      },
      { timeout: 3000 },
    );

    const profileItem = body.getByRole("menuitem", { name: /Profile/i });
    await userEvent.click(profileItem);

    await waitFor(
      async () => {
        await expect(body.queryByRole("menu")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
