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
import { StoryText, useStoryLocale } from "../story-i18n";

function CopyableInputGroupDemo() {
  const { text } = useStoryLocale();
  const [copied, setCopied] = useState(false);

  return (
    <div className="w-full max-w-sm space-y-1.5">
      <Label htmlFor="ig-interactive-url">
        <StoryText en="Registry endpoint" zh="Registry 接口地址" />
      </Label>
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
            aria-label={
              copied ? text("Copied endpoint", "已复制地址") : text("Copy endpoint", "复制地址")
            }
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
  render: function DefaultInputGroup() {
    const { text } = useStoryLocale();

    return (
      <div className="w-full max-w-sm space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="ig-search">
            <StoryText en="Search registry" zh="搜索 Registry" />
          </Label>
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              id="ig-search"
              placeholder={text("Filter 63 components...", "筛选 63 个组件...")}
            />
            <InputGroupAddon align="inline-end">
              <Kbd className="text-foreground/80">⌘K</Kbd>
            </InputGroupAddon>
          </InputGroup>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ig-price">
            <StoryText en="Monthly budget" zh="月度预算" />
          </Label>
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
    );
  },
};

export const WithTextarea: Story = {
  render: function InputGroupWithTextarea() {
    const { text } = useStoryLocale();

    return (
      <div className="w-full max-w-sm space-y-1.5">
        <Label htmlFor="ig-notes">
          <StoryText en="Release summary" zh="发布摘要" />
        </Label>
        <InputGroup>
          <InputGroupTextarea
            id="ig-notes"
            placeholder={text("Write changelog notes...", "编写更新日志...")}
            rows={3}
          />
          <InputGroupAddon align="block-end" className="justify-between border-t pt-2">
            <InputGroupText>
              <StoryText en="Markdown supported" zh="支持 Markdown" />
            </InputGroupText>
            <InputGroupButton variant="secondary" size="xs">
              <StoryText en="Preview" zh="预览" />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    );
  },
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
