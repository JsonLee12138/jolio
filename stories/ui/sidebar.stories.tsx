import {
  EllipsisIcon,
  FileTextIcon,
  FolderIcon,
  HouseIcon,
  SettingsIcon,
} from "@animateicons/react/lucide";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAnimatedIcon } from "@/hooks/use-animated-icon";
import { PlusIcon } from "@/lib/animated-icons";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Sidebar",
  component: Sidebar,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      story: {
        inline: false,
        iframeHeight: 500,
      },
    },
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Sidebar>;

export default meta;

type Story = StoryObj<typeof meta>;

function SidebarStatusBadge() {
  const { state } = useSidebar();
  const { text } = useStoryLocale();

  const zhState = state === "expanded" ? "已展开" : "已收起";

  return (
    <span data-testid="sidebar-state-label" className="text-xs font-medium text-muted-foreground">
      {text(`Sidebar: ${state}`, `侧边栏：${zhState}`)}
    </span>
  );
}

function SidebarDemoLayout({
  collapsible = "icon",
}: {
  collapsible?: "offcanvas" | "icon" | "none";
}) {
  const { text } = useStoryLocale();
  const addProjectIcon = useAnimatedIcon({ initial: true, hover: true });
  const overviewIcon = useAnimatedIcon({ initial: true, hover: true });
  const componentsIcon = useAnimatedIcon({ initial: true, hover: true });
  const componentOptionsIcon = useAnimatedIcon({ initial: true, hover: true });
  const docsIcon = useAnimatedIcon({ initial: true, hover: true });
  const settingsIcon = useAnimatedIcon({ initial: true, hover: true });

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen>
        <Sidebar collapsible={collapsible}>
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" tooltip={text("Jolio Workspace", "Jolio 工作区")}>
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                    J
                  </span>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      <StoryText en="Jolio Registry" zh="Jolio 源码库" />
                    </span>
                    <span className="truncate text-xs text-muted-foreground">Base Nova</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <SidebarInput
              aria-label={text("Search sidebar", "搜索侧边栏")}
              placeholder={text("Filter navigation...", "筛选导航...")}
            />
          </SidebarHeader>
          <SidebarSeparator />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-sidebar-foreground/80">
                <StoryText en="Workspace" zh="工作区" />
              </SidebarGroupLabel>
              <SidebarGroupAction
                aria-label={text("Add project", "新建项目")}
                title={text("Add project", "新建项目")}
                {...addProjectIcon.triggerProps}
              >
                <PlusIcon {...addProjectIcon.iconProps} size={16} />
              </SidebarGroupAction>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive
                      tooltip={text("Overview", "概览")}
                      {...overviewIcon.triggerProps}
                    >
                      <HouseIcon {...overviewIcon.iconProps} size={16} />
                      <span>
                        <StoryText en="Overview" zh="概览" />
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip={text("Components", "组件")}
                      {...componentsIcon.triggerProps}
                    >
                      <FolderIcon {...componentsIcon.iconProps} size={16} />
                      <span>
                        <StoryText en="Components" zh="组件" />
                      </span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>63</SidebarMenuBadge>
                    <SidebarMenuAction
                      aria-label={text("Component options", "组件选项")}
                      {...componentOptionsIcon.triggerProps}
                    >
                      <EllipsisIcon {...componentOptionsIcon.iconProps} size={16} />
                    </SidebarMenuAction>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton
                          href="#button"
                          isActive
                          onClick={(e) => e.preventDefault()}
                        >
                          <span>
                            <StoryText en="Button" zh="按钮" />
                          </span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton href="#dialog" onClick={(e) => e.preventDefault()}>
                          <span>
                            <StoryText en="Dialog" zh="对话框" />
                          </span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip={text("Documentation", "文档")}
                      {...docsIcon.triggerProps}
                    >
                      <FileTextIcon {...docsIcon.iconProps} size={16} />
                      <span>
                        <StoryText en="Documentation" zh="文档" />
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip={text("Settings", "设置")}
                  {...settingsIcon.triggerProps}
                >
                  <SettingsIcon {...settingsIcon.iconProps} size={16} />
                  <span>
                    <StoryText en="Settings" zh="设置" />
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 items-center justify-between border-b px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger aria-label={text("Toggle sidebar navigation", "切换侧边栏导航")} />
              <span className="text-sm font-medium">
                <StoryText en="Component Catalog" zh="组件目录" />
              </span>
            </div>
            <SidebarStatusBadge />
          </header>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <h1 className="text-base font-semibold">
              <StoryText en="Workspace Content" zh="工作区内容" />
            </h1>
            <p className="max-w-md text-sm text-muted-foreground">
              <StoryText
                en="Use the sidebar trigger or rail to collapse the navigation into an icon rail or expand it back to full width."
                zh="使用侧边栏触发器或拖拽导轨将导航折叠为图标栏，或重新展开至完整宽度。"
              />
            </p>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

export const Default: Story = {
  render: () => <SidebarDemoLayout />,
};

export const Offcanvas: Story = {
  render: () => <SidebarDemoLayout collapsible="offcanvas" />,
};

export const Interactive: Story = {
  render: () => <SidebarDemoLayout />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Toggle sidebar navigation" });

    const desktopSidebar = canvasElement.querySelector<HTMLElement>(
      '[data-slot="sidebar"][data-state]',
    );

    if (desktopSidebar) {
      await expect(desktopSidebar).toHaveAttribute("data-state", "expanded");
      await expect(canvas.getByTestId("sidebar-state-label")).toHaveTextContent(
        "Sidebar: expanded",
      );

      await userEvent.click(trigger);
      await waitFor(async () => {
        await expect(desktopSidebar).toHaveAttribute("data-state", "collapsed");
        await expect(canvas.getByTestId("sidebar-state-label")).toHaveTextContent(
          "Sidebar: collapsed",
        );
      });

      await userEvent.click(trigger);
      await waitFor(async () => {
        await expect(desktopSidebar).toHaveAttribute("data-state", "expanded");
        await expect(canvas.getByTestId("sidebar-state-label")).toHaveTextContent(
          "Sidebar: expanded",
        );
      });
    } else {
      await userEvent.click(trigger);
      await waitFor(async () => {
        await expect(body.getByRole("dialog")).toBeVisible();
      });
    }
  },
};
