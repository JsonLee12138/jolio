import type { Meta, StoryObj } from "@storybook/react-vite";
import { CommandIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { StoryText } from "../story-i18n";

const meta = {
  title: "UI/Kbd",
  component: Kbd,
  tags: ["autodocs"],
  args: {
    children: "⌘K",
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Kbd>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "⌘K",
    className: "text-foreground",
  },
};

export const KeyCombination: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <KbdGroup>
        <Kbd className="text-foreground">
          <CommandIcon />
        </Kbd>
        <Kbd className="text-foreground">K</Kbd>
      </KbdGroup>
      <KbdGroup>
        <Kbd className="text-foreground">Ctrl</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd className="text-foreground">Shift</Kbd>
        <span aria-hidden="true">+</span>
        <Kbd className="text-foreground">P</Kbd>
      </KbdGroup>
      <Kbd className="text-foreground">Esc</Kbd>
    </div>
  ),
};

export const InButton: Story = {
  render: () => (
    <Button variant="outline" className="gap-2">
      <SearchIcon data-icon="inline-start" />
      <span>
        <StoryText en="Search registry" zh="搜索 Registry" />
      </span>
      <KbdGroup className="ms-1">
        <Kbd className="text-foreground">⌘</Kbd>
        <Kbd className="text-foreground">K</Kbd>
      </KbdGroup>
    </Button>
  ),
};
