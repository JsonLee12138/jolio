import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/NavigationMenu",
  component: NavigationMenu,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof NavigationMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>
            <StoryText en="Getting started" zh="快速开始" />
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-72 gap-1 p-1">
              <li>
                <NavigationMenuLink href="#introduction" className="flex-col items-start gap-0.5">
                  <span className="font-medium">
                    <StoryText en="Introduction" zh="介绍" />
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <StoryText
                      en="Mode A registry components built on Base UI and Animate UI."
                      zh="基于 Base UI 与 Animate UI 构建的 Mode A 源码注册表组件。"
                    />
                  </span>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#installation" className="flex-col items-start gap-0.5">
                  <span className="font-medium">
                    <StoryText en="Installation" zh="安装指南" />
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <StoryText
                      en="Add components directly to your app with shadcn CLI."
                      zh="使用 shadcn CLI 将组件直接添加到您的应用中。"
                    />
                  </span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>
            <StoryText en="Components" zh="组件" />
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-1 p-1">
              <li>
                <NavigationMenuLink href="#overlays" className="flex-col items-start gap-0.5">
                  <span className="font-medium">
                    <StoryText en="Overlays" zh="浮层组件" />
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <StoryText
                      en="Dialogs, sheets, drawers, and popovers."
                      zh="对话框、侧边抽屉、底部抽屉与弹出框。"
                    />
                  </span>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#navigation" className="flex-col items-start gap-0.5">
                  <span className="font-medium">
                    <StoryText en="Navigation" zh="导航组件" />
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <StoryText
                      en="Breadcrumbs, menus, tabs, and sidebars."
                      zh="面包屑、菜单、选项卡与侧边栏。"
                    />
                  </span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#docs" className={navigationMenuTriggerStyle()}>
            <StoryText en="Documentation" zh="文档" />
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
};

export const Interactive: Story = {
  render: function InteractiveNavigationMenu() {
    const { text } = useStoryLocale();

    return (
      <NavigationMenu aria-label={text("Primary navigation", "主导航")}>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>
              <StoryText en="Getting started" zh="快速开始" />
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-64 gap-1 p-1">
                <li>
                  <NavigationMenuLink href="#introduction" className="flex-col items-start gap-0.5">
                    <span className="font-medium">
                      <StoryText en="Introduction" zh="介绍" />
                    </span>
                    <span className="text-xs text-muted-foreground">
                      <StoryText
                        en="Explore accessible Base UI primitives."
                        zh="探索无障碍的 Base UI 原语。"
                      />
                    </span>
                  </NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="#tokens" className="flex-col items-start gap-0.5">
                    <span className="font-medium">
                      <StoryText en="Design tokens" zh="设计令牌" />
                    </span>
                    <span className="text-xs text-muted-foreground">
                      <StoryText
                        en="Inspect semantic colors and motion curves."
                        zh="查看语义化色彩与动效曲线。"
                      />
                    </span>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#changelog" className={navigationMenuTriggerStyle()}>
              <StoryText en="Changelog" zh="更新日志" />
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: /Getting started/i });
    await expect(body.queryByRole("link", { name: /Introduction/i })).not.toBeInTheDocument();

    await userEvent.click(trigger);

    await waitFor(
      async () => {
        await expect(body.getByRole("link", { name: /Introduction/i })).toBeVisible();
        await expect(body.getByRole("link", { name: /Design tokens/i })).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.keyboard("{Escape}");

    await waitFor(
      async () => {
        await expect(body.queryByRole("link", { name: /Introduction/i })).not.toBeInTheDocument();
        await expect(
          canvasElement.ownerDocument.body.querySelector("[data-base-ui-focus-guard]"),
        ).toBeNull();
      },
      { timeout: 3000 },
    );
  },
};
