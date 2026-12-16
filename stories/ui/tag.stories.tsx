import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Tag } from "@/components/ui/tag";
import { StoryText, useStoryLocale } from "../story-i18n";

function requireElement(el: Element | null, label = "element"): HTMLElement {
  if (!(el instanceof HTMLElement)) {
    throw new Error(`Expected ${label} to be an HTMLElement`);
  }

  return el;
}

const meta = {
  title: "UI/Tag",
  component: Tag,
  tags: ["autodocs"],
  args: {
    children: "Design System",
    variant: "default",
    size: "sm",
  },
  parameters: {
    a11y: {
      test: "error",
    },
    docs: {
      description: {
        component:
          "Compact pill/tag component (`@/components/ui/tag`) supporting optional `hover` right-edge fade-overlay removal (zero layout width shift) and `always`-visible inline removal. Reused by [UI/Combobox](?path=/docs/ui-combobox--docs) chips and [CMS/TreeSelect](?path=/docs/cms-treeselect--docs) multi-select tags.",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "outline", "primary", "destructive"],
    },
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
    removeMode: {
      control: "select",
      options: ["hover", "always"],
    },
  },
} satisfies Meta<typeof Tag>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "React 19",
  },
  render: function DefaultTag(args) {
    const { localizeArg } = useStoryLocale();

    const content =
      args.children === "Design System"
        ? localizeArg(args.children, "Design System", "设计系统")
        : args.children;

    return <Tag {...args}>{content}</Tag>;
  },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Tag variant="default">
        <StoryText en="Default" zh="默认" />
      </Tag>
      <Tag variant="secondary">
        <StoryText en="Secondary" zh="次要" />
      </Tag>
      <Tag variant="outline">
        <StoryText en="Outline" zh="描边" />
      </Tag>
      <Tag variant="primary">
        <StoryText en="Primary" zh="主要" />
      </Tag>
      <Tag variant="destructive">
        <StoryText en="Destructive" zh="危险" />
      </Tag>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Tag size="sm" removable onRemove={() => undefined}>
        <StoryText en="Small Tag" zh="小号标签" />
      </Tag>
      <Tag size="default" removable onRemove={() => undefined}>
        <StoryText en="Default Tag" zh="默认标签" />
      </Tag>
      <Tag size="lg" removable onRemove={() => undefined}>
        <StoryText en="Large Tag" zh="大号标签" />
      </Tag>
    </div>
  ),
};

export const RemovableModes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Tag removable removeMode="hover" onRemove={() => undefined}>
        <StoryText en="Hover Remove" zh="悬停移除" />
      </Tag>
      <Tag variant="secondary" removable removeMode="always" onRemove={() => undefined}>
        <StoryText en="Always Remove" zh="常驻移除" />
      </Tag>
      <Tag variant="outline" removable disabled onRemove={() => undefined}>
        <StoryText en="Disabled Tag" zh="禁用标签" />
      </Tag>
      <Tag variant="outline" removable readOnly onRemove={() => undefined}>
        <StoryText en="Read-Only Tag" zh="只读标签" />
      </Tag>
    </div>
  ),
};

function InteractiveTagsDemo() {
  const [tags, setTags] = React.useState(["Next.js", "Vite", "Astro", "Remix"]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5" data-testid="tags-hover-list">
        {tags.map((item) => (
          <Tag
            key={item}
            removable
            removeMode="hover"
            onRemove={() => setTags((prev) => prev.filter((t) => t !== item))}
          >
            {item}
          </Tag>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-1.5" data-testid="tags-guards">
        <Tag removable disabled onRemove={() => undefined}>
          <StoryText en="Disabled Item" zh="禁用项" />
        </Tag>
        <Tag removable readOnly onRemove={() => undefined}>
          <StoryText en="Read-Only Item" zh="只读项" />
        </Tag>
      </div>
    </div>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveTagsDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hoverScope = within(canvas.getByTestId("tags-hover-list"));

    const viteRemove = requireElement(
      canvasElement.querySelector(
        '[data-testid="tags-hover-list"] button[aria-label="Remove Vite"]',
      ),
      "Remove Vite button",
    );

    await expect(viteRemove).not.toBeNull();
    await expect(viteRemove).not.toBeVisible();

    const viteTag = requireElement(viteRemove.closest('[data-slot="tag"]'), "Vite tag");
    const widthBefore = viteTag.getBoundingClientRect().width;

    await userEvent.hover(viteTag);
    await waitFor(async () => {
      await expect(hoverScope.getByRole("button", { name: "Remove Vite" })).toBeVisible();
    });
    await expect(viteTag.getBoundingClientRect().width).toBe(widthBefore);

    await userEvent.click(hoverScope.getByRole("button", { name: "Remove Vite" }));
    await waitFor(async () => {
      await expect(
        canvasElement.querySelector(
          '[data-testid="tags-hover-list"] button[aria-label="Remove Vite"]',
        ),
      ).toBeNull();
    });

    const guardScope = within(canvas.getByTestId("tags-guards"));
    await expect(guardScope.queryByRole("button")).toBeNull();
  },
};
