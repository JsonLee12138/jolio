import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  FileTextIcon,
  FolderIcon,
  HomeIcon,
  MoreHorizontalIcon,
  PlusIcon,
  SettingsIcon,
} from "lucide-react";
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
  return (
    <span data-testid="sidebar-state-label" className="text-xs font-medium text-muted-foreground">
      Sidebar: {state}
    </span>
  );
}

function SidebarDemoLayout({
  collapsible = "icon",
}: {
  collapsible?: "offcanvas" | "icon" | "none";
}) {
  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen>
        <Sidebar collapsible={collapsible}>
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" tooltip="Jolio Workspace">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                    J
                  </span>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">Jolio Registry</span>
                    <span className="truncate text-xs text-muted-foreground">Base Nova</span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <SidebarInput aria-label="Search sidebar" placeholder="Filter navigation..." />
          </SidebarHeader>
          <SidebarSeparator />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-sidebar-foreground/80">
                Workspace
              </SidebarGroupLabel>
              <SidebarGroupAction aria-label="Add project" title="Add project">
                <PlusIcon />
              </SidebarGroupAction>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton isActive tooltip="Overview">
                      <HomeIcon />
                      <span>Overview</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Components">
                      <FolderIcon />
                      <span>Components</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>63</SidebarMenuBadge>
                    <SidebarMenuAction aria-label="Component options">
                      <MoreHorizontalIcon />
                    </SidebarMenuAction>
                    <SidebarMenuSub>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton
                          href="#button"
                          isActive
                          onClick={(e) => e.preventDefault()}
                        >
                          <span>Button</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton href="#dialog" onClick={(e) => e.preventDefault()}>
                          <span>Dialog</span>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton tooltip="Documentation">
                      <FileTextIcon />
                      <span>Documentation</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Settings">
                  <SettingsIcon />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <header className="flex h-12 items-center justify-between border-b px-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger aria-label="Toggle sidebar navigation" />
              <span className="text-sm font-medium">Component Catalog</span>
            </div>
            <SidebarStatusBadge />
          </header>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <h1 className="text-base font-semibold">Workspace Content</h1>
            <p className="max-w-md text-sm text-muted-foreground">
              Use the sidebar trigger or rail to collapse the navigation into an icon rail or expand
              it back to full width.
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
