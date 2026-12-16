import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChevronsUpDownIcon } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Collapsible",
  component: Collapsible,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Collapsible>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory() {
    const { text } = useStoryLocale();

    return (
      <Collapsible defaultOpen className="w-full max-w-sm space-y-2">
        <div className="flex items-center justify-between gap-4 px-1">
          <span className="text-sm font-medium">
            <StoryText en="@jolio/registry packages" zh="@jolio/registry 依赖包" />
          </span>
          <CollapsibleTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={text("Toggle packages", "展开或收起依赖包")}
              />
            }
          >
            <ChevronsUpDownIcon />
          </CollapsibleTrigger>
        </div>
        <div className="rounded-md border px-3 py-2 font-mono text-sm">@base-ui/react</div>
        <CollapsibleContent className="space-y-2">
          <div className="rounded-md border px-3 py-2 font-mono text-sm">@animate-ui/react</div>
          <div className="rounded-md border px-3 py-2 font-mono text-sm">lucide-react</div>
        </CollapsibleContent>
      </Collapsible>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(
      async () => {
        const item = canvas.getByText("@animate-ui/react");
        const content = item.closest("[data-slot='collapsible-content']");
        await expect(item).toBeVisible();
        await expect(content ? getComputedStyle(content).opacity : "1").toBe("1");
      },
      { timeout: 3000 },
    );
  },
};

export const Interactive: Story = {
  render: () => (
    <Collapsible defaultOpen={false} className="w-full max-w-sm space-y-2">
      <div className="flex items-center justify-between gap-4 px-1">
        <span className="text-sm font-medium">
          <StoryText en="Release artifacts" zh="发布产物" />
        </span>
        <CollapsibleTrigger render={<Button variant="outline" size="sm" />}>
          <StoryText en="Details" zh="详情" />
          <span className="sr-only">
            <StoryText en=" for release artifacts" zh="：查看发布产物" />
          </span>
          <ChevronsUpDownIcon aria-hidden="true" />
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-3 py-2 text-sm">registry.json</div>
      <CollapsibleContent className="space-y-2">
        <div className="rounded-md border px-3 py-2 text-sm">button.json</div>
        <div className="rounded-md border px-3 py-2 text-sm">dialog.json</div>
      </CollapsibleContent>
    </Collapsible>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Details for release artifacts" });

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText("button.json")).not.toBeInTheDocument();

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(
      async () => {
        await expect(canvas.getByText("button.json")).toBeVisible();
      },
      { timeout: 3000 },
    );

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(
      async () => {
        await expect(canvas.queryByText("button.json")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  },
};
