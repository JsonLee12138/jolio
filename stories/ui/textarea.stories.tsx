import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StoryText, useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  args: {
    placeholder: "Write release notes...",
    disabled: false,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Textarea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultTextarea(args) {
    const { text } = useStoryLocale();

    const placeholder =
      args.placeholder === "Write release notes..."
        ? text("Write release notes...", "编写发布说明...")
        : args.placeholder;

    return (
      <div className="grid w-full max-w-sm gap-2">
        <Label htmlFor="textarea-notes">
          <StoryText en="Workspace notes" zh="工作区备注" />
        </Label>
        <Textarea id="textarea-notes" {...args} placeholder={placeholder} />
      </div>
    );
  },
};

export const Disabled: Story = {
  render: function DisabledTextarea() {
    const { text } = useStoryLocale();

    return (
      <div className="grid w-full max-w-sm gap-2">
        <Label htmlFor="textarea-disabled">
          <StoryText en="Archived summary" zh="已归档摘要" />
        </Label>
        <Textarea
          id="textarea-disabled"
          disabled
          defaultValue={text(
            "This release summary is locked and read-only.",
            "此发布摘要已锁定，仅支持只读。",
          )}
        />
      </div>
    );
  },
};

export const Invalid: Story = {
  render: function InvalidTextarea() {
    const { text } = useStoryLocale();

    return (
      <div className="grid w-full max-w-sm gap-2">
        <Label htmlFor="textarea-invalid">
          <StoryText en="Rejection reason" zh="驳回原因" />
        </Label>
        <Textarea
          id="textarea-invalid"
          aria-invalid={true}
          aria-describedby="textarea-invalid-hint"
          placeholder={text(
            "Explain why this change needs revisions...",
            "请说明此变更需要修改的原因...",
          )}
        />
        <p id="textarea-invalid-hint" className="text-xs text-destructive">
          <StoryText en="Please enter at least 10 characters." zh="请至少输入 10 个字符。" />
        </p>
      </div>
    );
  },
};

export const Interactive: Story = {
  args: {
    onChange: fn(),
  },
  render: function InteractiveTextarea(args) {
    const { text } = useStoryLocale();

    return (
      <div className="grid w-full max-w-sm gap-2">
        <Label htmlFor="textarea-interactive">
          <StoryText en="Feedback" zh="意见反馈" />
        </Label>
        <Textarea
          id="textarea-interactive"
          placeholder={text("Share feedback...", "分享您的反馈...")}
          {...args}
        />
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByLabelText("Feedback");

    await expect(textarea).toHaveValue("");
    await userEvent.type(textarea, "Smooth keyboard focus and spacing.");
    await expect(textarea).toHaveValue("Smooth keyboard focus and spacing.");
    await expect(args.onChange).toHaveBeenCalled();
  },
};

export const ImeComposition: Story = {
  args: {
    onPressEnter: fn(),
  },
  render: function ImeCompositionTextarea(args) {
    const { text } = useStoryLocale();

    return (
      <div className="grid w-full max-w-sm gap-2">
        <Label htmlFor="textarea-ime">
          <StoryText en="IME composition guard" zh="输入法组合输入防护" />
        </Label>
        <Textarea
          id="textarea-ime"
          placeholder={text("Type with IME and press Enter...", "使用输入法输入并按回车...")}
          {...args}
        />
      </div>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByLabelText("IME composition guard");

    textarea.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true, data: "ni" }));
    textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await expect(args.onPressEnter).not.toHaveBeenCalled();

    textarea.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "你" }));

    const webkitEnter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true });
    Object.defineProperty(webkitEnter, "keyCode", { value: 229 });
    textarea.dispatchEvent(webkitEnter);
    await expect(args.onPressEnter).not.toHaveBeenCalled();

    textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await expect(args.onPressEnter).toHaveBeenCalledTimes(1);
  },
};
