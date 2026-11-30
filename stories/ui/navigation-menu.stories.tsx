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
          <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-72 gap-1 p-1">
              <li>
                <NavigationMenuLink href="#introduction" className="flex-col items-start gap-0.5">
                  <span className="font-medium">Introduction</span>
                  <span className="text-xs text-muted-foreground">
                    Mode A registry components built on Base UI and Animate UI.
                  </span>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#installation" className="flex-col items-start gap-0.5">
                  <span className="font-medium">Installation</span>
                  <span className="text-xs text-muted-foreground">
                    Add components directly to your app with shadcn CLI.
                  </span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-1 p-1">
              <li>
                <NavigationMenuLink href="#overlays" className="flex-col items-start gap-0.5">
                  <span className="font-medium">Overlays</span>
                  <span className="text-xs text-muted-foreground">
                    Dialogs, sheets, drawers, and popovers.
                  </span>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#navigation" className="flex-col items-start gap-0.5">
                  <span className="font-medium">Navigation</span>
                  <span className="text-xs text-muted-foreground">
                    Breadcrumbs, menus, tabs, and sidebars.
                  </span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#docs" className={navigationMenuTriggerStyle()}>
            Documentation
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
};

export const Interactive: Story = {
  render: () => (
    <NavigationMenu aria-label="Primary navigation">
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-1 p-1">
              <li>
                <NavigationMenuLink href="#introduction" className="flex-col items-start gap-0.5">
                  <span className="font-medium">Introduction</span>
                  <span className="text-xs text-muted-foreground">
                    Explore accessible Base UI primitives.
                  </span>
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#tokens" className="flex-col items-start gap-0.5">
                  <span className="font-medium">Design tokens</span>
                  <span className="text-xs text-muted-foreground">
                    Inspect semantic colors and motion curves.
                  </span>
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#changelog" className={navigationMenuTriggerStyle()}>
            Changelog
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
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
