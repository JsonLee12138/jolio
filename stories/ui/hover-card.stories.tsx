import type { Meta, StoryObj } from "@storybook/react-vite";
import { CalendarDays } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

const AVATAR_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#18181b"/><text x="32" y="40" text-anchor="middle" fill="#fafafa" font-family="sans-serif" font-size="22" font-weight="600">JL</text></svg>',
  );

const meta = {
  title: "UI/HoverCard",
  component: HoverCard,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof HoverCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <HoverCard>
      <HoverCardTrigger render={<Button variant="link" />}>@jolio-ui</HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="flex justify-between gap-4">
          <Avatar>
            <AvatarImage src={AVATAR_DATA_URI} alt="Jolio UI avatar" />
            <AvatarFallback>JL</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold">@jolio-ui</h4>
            <p className="text-sm text-muted-foreground">
              Base UI primitives paired with Animate UI motion physics.
            </p>
            <div className="flex items-center pt-1 text-xs text-muted-foreground">
              <CalendarDays className="mr-1.5 size-3.5" aria-hidden="true" />
              Updated November 2026
            </div>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
};

export const Interactive: Story = {
  render: () => (
    <HoverCard>
      <HoverCardTrigger delay={0} closeDelay={0} render={<Button variant="link" />}>
        Preview registry info
      </HoverCardTrigger>
      <HoverCardContent className="w-72">
        <div className="space-y-1">
          <h4 className="text-sm font-semibold">Mode A Registry</h4>
          <p className="text-sm text-muted-foreground">
            Unbundled TypeScript components synced directly into consumer apps.
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    const trigger = canvas.getByRole("button", { name: "Preview registry info" });
    await expect(
      body.queryByText("Unbundled TypeScript components synced directly into consumer apps."),
    ).not.toBeInTheDocument();

    await userEvent.hover(trigger);

    await waitFor(
      async () => {
        await expect(body.getByText("Mode A Registry")).toBeVisible();
        await expect(
          body.getByText("Unbundled TypeScript components synced directly into consumer apps."),
        ).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.unhover(trigger);

    await waitFor(
      async () => {
        await expect(body.queryByText("Mode A Registry")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
