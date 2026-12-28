import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { GlobeIcon, SparklesIcon } from "lucide-react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  PromptInput,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputDropOverlay,
  PromptInputFileTrigger,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTag,
  PromptInputTags,
  PromptInputTextarea,
  PromptInputTools,
  type PromptInputFileItem,
} from "@/components/ai/prompt-input";
import { StoryText, useStoryLocale } from "../story-i18n";

const previewImageSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='10' fill='%231a6cc4'/%3E%3Ccircle cx='28' cy='28' r='8' fill='%23ffffff'/%3E%3Cpath d='M12 62l18-20 12 12 10-12 16 20H12z' fill='%23ffffff'/%3E%3C/svg%3E";

const meta = {
  title: "AI/PromptInput",
  component: PromptInput,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof PromptInput>;

export default meta;

type Story = StoryObj<typeof meta>;

function DefaultPromptInputDemo() {
  const { text } = useStoryLocale();
  const [webSearch, setWebSearch] = React.useState(false);
  const [thinking, setThinking] = React.useState(true);
  const [lastSubmitted, setLastSubmitted] = React.useState<string | null>(null);

  return (
    <div className="w-full max-w-2xl space-y-2">
      <PromptInput
        onSubmit={(payload) => {
          setLastSubmitted(
            `${payload.text} (${payload.files.length} file${payload.files.length === 1 ? "" : "s"})`,
          );
        }}
      >
        <PromptInputHeader>
          <PromptInputAttachments />
        </PromptInputHeader>
        <PromptInputBody>
          <PromptInputTextarea
            aria-label={text("Prompt input", "提示词输入框")}
            placeholder={text(
              "Ask anything, paste images, or drop files...",
              "输入问题，支持粘贴图片或拖入文件...",
            )}
          />
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools>
            <PromptInputFileTrigger aria-label={text("Attach files", "添加附件")} />
            <PromptInputTags aria-label={text("Prompt modes", "模式标签")}>
              <PromptInputTag pressed={thinking} onClick={() => setThinking((prev) => !prev)}>
                <SparklesIcon aria-hidden="true" className="size-3" />
                <StoryText en="Reasoning" zh="深度思考" />
              </PromptInputTag>
              <PromptInputTag pressed={webSearch} onClick={() => setWebSearch((prev) => !prev)}>
                <GlobeIcon aria-hidden="true" className="size-3" />
                <StoryText en="Search" zh="联网搜索" />
              </PromptInputTag>
            </PromptInputTags>
          </PromptInputTools>
          <PromptInputSubmit aria-label={text("Send message", "发送消息")} />
        </PromptInputFooter>
        <PromptInputDropOverlay>
          {text("Drop files to attach", "松开以添加附件")}
        </PromptInputDropOverlay>
      </PromptInput>
      {lastSubmitted ? (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          <StoryText en="Last sent:" zh="最近发送：" /> {lastSubmitted}
        </p>
      ) : null}
    </div>
  );
}

export const Default: Story = {
  render: () => <DefaultPromptInputDemo />,
};

function TagsAndFilesDemo() {
  const { text } = useStoryLocale();
  const [contextTags, setContextTags] = React.useState(["src/app.tsx", "design-tokens.css"]);

  const [files, setFiles] = React.useState<PromptInputFileItem[]>([
    {
      id: "preset-image",
      name: "wireframe.svg",
      size: 12480,
      type: "image/svg+xml",
      previewUrl: previewImageSvg,
      status: "done",
    },
    {
      id: "preset-doc",
      name: "spec.md",
      size: 4096,
      type: "text/markdown",
      status: "done",
    },
  ]);

  return (
    <div className="w-full max-w-2xl">
      <PromptInput
        files={files}
        onFilesChange={setFiles}
        defaultValue={text(
          "Review these files and summarize UI changes.",
          "检查这些文件并总结 UI 改动。",
        )}
      >
        <PromptInputHeader>
          {contextTags.length > 0 ? (
            <PromptInputTags aria-label={text("Context tags", "上下文标签")}>
              {contextTags.map((tag) => (
                <PromptInputTag
                  key={tag}
                  variant="secondary"
                  removeMode="always"
                  removeLabel={text(`Remove ${tag}`, `移除 ${tag}`)}
                  onRemove={() => setContextTags((prev) => prev.filter((item) => item !== tag))}
                >
                  {tag}
                </PromptInputTag>
              ))}
            </PromptInputTags>
          ) : null}
          <PromptInputAttachments />
        </PromptInputHeader>
        <PromptInputBody>
          <PromptInputTextarea aria-label={text("Prompt input", "提示词输入框")} />
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools>
            <PromptInputFileTrigger aria-label={text("Attach files", "添加附件")} />
          </PromptInputTools>
          <PromptInputSubmit aria-label={text("Send message", "发送消息")} />
        </PromptInputFooter>
        <PromptInputDropOverlay>
          {text("Drop files to attach", "松开以添加附件")}
        </PromptInputDropOverlay>
      </PromptInput>
    </div>
  );
}

export const WithTagsAndFiles: Story = {
  render: () => <TagsAndFilesDemo />,
};

export const States: Story = {
  render: function PromptInputStates() {
    const { text } = useStoryLocale();

    return (
      <div className="w-full max-w-2xl space-y-4">
        <PromptInput status="submitted" defaultValue={text("Generating summary...", "正在提交...")}>
          <PromptInputBody>
            <PromptInputTextarea aria-label={text("Submitted prompt", "提交中输入框")} />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputFileTrigger />
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>

        <PromptInput
          status="streaming"
          onStop={() => {}}
          defaultValue={text("Streaming answer...", "流式输出中...")}
        >
          <PromptInputBody>
            <PromptInputTextarea aria-label={text("Streaming prompt", "流式输出输入框")} />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputFileTrigger />
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>

        <PromptInput disabled defaultValue={text("Disabled composer", "禁用状态输入框")}>
          <PromptInputBody>
            <PromptInputTextarea aria-label={text("Disabled prompt", "禁用输入框")} />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <PromptInputFileTrigger />
            </PromptInputTools>
            <PromptInputSubmit />
          </PromptInputFooter>
        </PromptInput>
      </div>
    );
  },
};

function InteractivePromptInputDemo({
  onSubmit,
}: {
  onSubmit?: React.ComponentProps<typeof PromptInput>["onSubmit"];
}) {
  const { text } = useStoryLocale();
  const [contextTags, setContextTags] = React.useState(["context.md"]);
  const [reasoning, setReasoning] = React.useState(false);

  return (
    <div className="w-full max-w-2xl">
      <PromptInput onSubmit={onSubmit}>
        <PromptInputHeader>
          {contextTags.length > 0 ? (
            <PromptInputTags aria-label={text("Context tags", "上下文标签")}>
              {contextTags.map((tag) => (
                <PromptInputTag
                  key={tag}
                  variant="secondary"
                  removeMode="always"
                  onRemove={() => setContextTags((prev) => prev.filter((item) => item !== tag))}
                >
                  {tag}
                </PromptInputTag>
              ))}
            </PromptInputTags>
          ) : null}
          <PromptInputAttachments />
        </PromptInputHeader>
        <PromptInputBody>
          <PromptInputTextarea
            aria-label={text("Prompt message", "提示词内容")}
            placeholder={text("Write a prompt...", "输入提示词...")}
          />
        </PromptInputBody>
        <PromptInputFooter>
          <PromptInputTools>
            <PromptInputFileTrigger aria-label={text("Attach files", "添加附件")} />
            <PromptInputTags aria-label={text("Mode tags", "模式标签")}>
              <PromptInputTag pressed={reasoning} onClick={() => setReasoning((prev) => !prev)}>
                <StoryText en="Reasoning" zh="深度思考" />
              </PromptInputTag>
            </PromptInputTags>
          </PromptInputTools>
          <PromptInputSubmit aria-label={text("Send message", "发送消息")} />
        </PromptInputFooter>
        <PromptInputDropOverlay />
      </PromptInput>
    </div>
  );
}

export const Interactive: Story = {
  args: {
    onSubmit: fn(),
  },
  render: (args) => <InteractivePromptInputDemo onSubmit={args.onSubmit} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);

    // 1. Remove context tag
    await expect(canvas.getByText("context.md")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove context.md" }));
    await expect(canvas.queryByText("context.md")).toBeNull();

    // 2. Toggle mode tag
    const reasoningTag = canvas.getByRole("button", { name: "Reasoning" });
    await expect(reasoningTag).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(reasoningTag);
    await expect(reasoningTag).toHaveAttribute("aria-pressed", "true");

    // 3. Attach file via hidden file input and remove it
    const fileInput = canvasElement.querySelector('[data-slot="prompt-input-file-input"]');

    if (!(fileInput instanceof HTMLInputElement)) {
      throw new Error("Expected hidden prompt file input element.");
    }

    const notesFile = new File(["hello"], "notes.txt", { type: "text/plain" });
    await userEvent.upload(fileInput, notesFile);
    await expect(canvas.getByText("notes.txt")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove notes.txt" }));
    await expect(canvas.queryByText("notes.txt")).toBeNull();

    // 4. Drag and drop file
    const form = canvasElement.querySelector('[data-slot="prompt-input"]');

    if (!(form instanceof HTMLElement)) {
      throw new Error("Expected prompt input form element.");
    }

    const droppedFile = new File(["body"], "dropped.md", { type: "text/markdown" });
    const dropTransfer = new DataTransfer();
    dropTransfer.items.add(droppedFile);
    form.dispatchEvent(new DragEvent("dragenter", { bubbles: true, dataTransfer: dropTransfer }));
    form.dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer: dropTransfer }));
    await waitFor(async () => {
      await expect(canvas.getByText("dropped.md")).toBeVisible();
    });

    // 5. Paste file
    const textarea = canvas.getByRole("textbox", { name: "Prompt message" });
    const pastedFile = new File(["img"], "pasted.txt", { type: "text/plain" });
    const pasteTransfer = new DataTransfer();
    pasteTransfer.items.add(pastedFile);
    textarea.dispatchEvent(
      new ClipboardEvent("paste", {
        bubbles: true,
        cancelable: true,
        clipboardData: pasteTransfer,
      }),
    );
    await waitFor(async () => {
      await expect(canvas.getByText("pasted.txt")).toBeVisible();
    });

    // 6. Shift+Enter does not submit; IME Enter does not submit; plain Enter submits
    await userEvent.type(textarea, "Hello Jolio");
    textarea.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    await expect(args.onSubmit).not.toHaveBeenCalled();

    textarea.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true, data: "ni" }));
    textarea.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    await expect(args.onSubmit).not.toHaveBeenCalled();

    textarea.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true, data: "你" }));
    textarea.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );

    await waitFor(async () => {
      await expect(args.onSubmit).toHaveBeenCalledTimes(1);
    });

    await expect(args.onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: "Hello Jolio",
        files: [
          expect.objectContaining({ name: "dropped.md" }),
          expect.objectContaining({ name: "pasted.txt" }),
        ],
      }),
      expect.anything(),
    );
  },
};
