import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { StoryText } from "../story-i18n";

function MenubarDemo() {
  const [alwaysShowBookmarks, setAlwaysShowBookmarks] = useState(true);
  const [profile, setProfile] = useState("benoit");

  return (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>
          <StoryText en="File" zh="文件" />
        </MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel>
              <StoryText en="Document" zh="文档" />
            </MenubarLabel>
            <MenubarItem>
              <StoryText en="New Tab" zh="新建标签页" /> <MenubarShortcut>⌘T</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              <StoryText en="New Window" zh="新建窗口" /> <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
          </MenubarGroup>
          <MenubarSeparator />
          <MenubarSub>
            <MenubarSubTrigger>
              <StoryText en="Share" zh="分享" />
            </MenubarSubTrigger>
            <MenubarSubContent>
              <MenubarItem>
                <StoryText en="Email link" zh="邮件链接" />
              </MenubarItem>
              <MenubarItem>
                <StoryText en="Messages" zh="信息" />
              </MenubarItem>
            </MenubarSubContent>
          </MenubarSub>
          <MenubarSeparator />
          <MenubarItem>
            <StoryText en="Print" zh="打印" /> <MenubarShortcut>⌘P</MenubarShortcut>
          </MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>
          <StoryText en="View" zh="视图" />
        </MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel>
              <StoryText en="Toolbar" zh="工具栏" />
            </MenubarLabel>
            <MenubarCheckboxItem
              checked={alwaysShowBookmarks}
              onCheckedChange={setAlwaysShowBookmarks}
            >
              <StoryText en="Always Show Bookmarks Bar" zh="始终显示书签栏" />
            </MenubarCheckboxItem>
          </MenubarGroup>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>
          <StoryText en="Profiles" zh="个人资料" />
        </MenubarTrigger>
        <MenubarContent>
          <MenubarGroup>
            <MenubarLabel>
              <StoryText en="Switch Profile" zh="切换资料" />
            </MenubarLabel>
            <MenubarRadioGroup value={profile} onValueChange={setProfile}>
              <MenubarRadioItem value="andy">Andy</MenubarRadioItem>
              <MenubarRadioItem value="benoit">Benoit</MenubarRadioItem>
            </MenubarRadioGroup>
          </MenubarGroup>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  );
}

const meta = {
  title: "UI/Menubar",
  component: Menubar,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Menubar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <MenubarDemo />,
};

export const Interactive: Story = {
  render: () => <MenubarDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const fileTrigger = canvas.getByRole("menuitem", { name: "File" });
    await expect(body.queryByRole("menu")).not.toBeInTheDocument();

    await userEvent.click(fileTrigger);

    await waitFor(
      async () => {
        const menu = body.getByRole("menu");
        await expect(menu).toBeVisible();
        await expect(within(menu).getByText("Document")).toBeVisible();
        await expect(within(menu).getByRole("menuitem", { name: /New Tab/i })).toBeVisible();
      },
      { timeout: 3000 },
    );

    const newTabItem = body.getByRole("menuitem", { name: /New Tab/i });
    await userEvent.click(newTabItem);
    await userEvent.keyboard("{Escape}");

    await waitFor(
      async () => {
        await expect(body.queryByRole("menu")).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );
  },
};
