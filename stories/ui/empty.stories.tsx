import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderOpenIcon, InboxIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

const meta = {
  title: "UI/Empty",
  component: Empty,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Empty className="max-w-md border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <InboxIcon />
        </EmptyMedia>
        <EmptyTitle>No messages yet</EmptyTitle>
        <EmptyDescription>
          When agents or collaborators send updates, they will appear in your inbox.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">
          <PlusIcon data-icon="inline-start" />
          New thread
        </Button>
      </EmptyContent>
    </Empty>
  ),
};

export const Minimal: Story = {
  render: () => (
    <Empty className="max-w-md">
      <EmptyHeader>
        <EmptyMedia>
          <FolderOpenIcon className="size-8 text-muted-foreground" />
        </EmptyMedia>
        <EmptyTitle>No registry files found</EmptyTitle>
        <EmptyDescription>
          Adjust your search query or{" "}
          <a href="#reset" onClick={(e) => e.preventDefault()}>
            reset filters
          </a>{" "}
          to view all 63 components.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
};
