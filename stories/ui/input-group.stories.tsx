import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckIcon, CopyIcon, SearchIcon } from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";

function CopyableInputGroupDemo() {
  const [copied, setCopied] = useState(false);

  return (
    <div className="w-full max-w-sm space-y-1.5">
      <Label htmlFor="ig-interactive-url">Registry endpoint</Label>
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id="ig-interactive-url"
          defaultValue="jolio.jsonlee12138.com/r/button.json"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={copied ? "Copied endpoint" : "Copy endpoint"}
            onClick={() => setCopied((prev) => !prev)}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

const meta = {
  title: "UI/InputGroup",
  component: InputGroup,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof InputGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-sm space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="ig-search">Search registry</Label>
        <InputGroup>
          <InputGroupAddon align="inline-start">
            <SearchIcon aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput id="ig-search" placeholder="Filter 63 components..." />
          <InputGroupAddon align="inline-end">
            <Kbd className="text-foreground/80">⌘K</Kbd>
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ig-price">Monthly budget</Label>
        <InputGroup>
          <InputGroupAddon align="inline-start">
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput id="ig-price" type="number" defaultValue="49" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>USD</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  ),
};

export const WithTextarea: Story = {
  render: () => (
    <div className="w-full max-w-sm space-y-1.5">
      <Label htmlFor="ig-notes">Release summary</Label>
      <InputGroup>
        <InputGroupTextarea id="ig-notes" placeholder="Write changelog notes..." rows={3} />
        <InputGroupAddon align="block-end" className="justify-between border-t pt-2">
          <InputGroupText>Markdown supported</InputGroupText>
          <InputGroupButton variant="secondary" size="xs">
            Preview
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
};

export const Interactive: Story = {
  render: () => <CopyableInputGroupDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Registry endpoint" });
    const copyButton = canvas.getByRole("button", { name: "Copy endpoint" });

    await userEvent.clear(input);
    await userEvent.type(input, "example.com/r/dialog.json");
    await expect(input).toHaveValue("example.com/r/dialog.json");

    await userEvent.click(copyButton);
    await expect(canvas.getByRole("button", { name: "Copied endpoint" })).toBeVisible();
  },
};
