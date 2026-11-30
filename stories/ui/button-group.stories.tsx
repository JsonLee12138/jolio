import type { Meta, StoryObj } from "@storybook/react-vite";
import { MinusIcon, PlusIcon, RotateCcwIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";

const meta = {
  title: "UI/ButtonGroup",
  component: ButtonGroup,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ButtonGroup aria-label="Document actions">
      <Button variant="outline">Archive</Button>
      <Button variant="outline">Report</Button>
      <Button variant="outline">Snooze</Button>
    </ButtonGroup>
  ),
};

export const WithSeparatorAndText: Story = {
  render: () => (
    <ButtonGroup aria-label="Protocol and URL prefix">
      <ButtonGroupText>https://</ButtonGroupText>
      <ButtonGroupSeparator />
      <Button variant="outline">Copy URL</Button>
      <Button variant="outline" size="icon" aria-label="Refresh URL">
        <RotateCcwIcon />
      </Button>
    </ButtonGroup>
  ),
};

export const Vertical: Story = {
  render: () => (
    <ButtonGroup orientation="vertical" aria-label="Canvas zoom controls">
      <Button variant="outline" size="icon" aria-label="Zoom in">
        <PlusIcon />
      </Button>
      <Button variant="outline" size="icon" aria-label="Zoom out">
        <MinusIcon />
      </Button>
      <Button variant="outline" size="icon" aria-label="Reset zoom">
        <RotateCcwIcon />
      </Button>
    </ButtonGroup>
  ),
};

export const WithInput: Story = {
  render: () => (
    <ButtonGroup className="w-full max-w-sm" aria-label="Search registry">
      <Input aria-label="Search components" placeholder="Search components..." />
      <Button variant="outline" size="icon" aria-label="Submit search">
        <SearchIcon />
      </Button>
    </ButtonGroup>
  ),
};
