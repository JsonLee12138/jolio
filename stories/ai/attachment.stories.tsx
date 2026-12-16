import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  FileTextIcon,
  ImageIcon,
  Loader2Icon,
  RotateCwIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react";
import { expect, userEvent, within } from "storybook/test";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ai/attachment";
import { StoryText, useStoryLocale } from "../story-i18n";

const previewImageSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='10' fill='%231a6cc4'/%3E%3Ccircle cx='28' cy='28' r='8' fill='%23ffffff'/%3E%3Cpath d='M12 62l18-20 12 12 10-12 16 20H12z' fill='%23ffffff'/%3E%3C/svg%3E";

const meta = {
  title: "AI/Attachment",
  component: Attachment,
  tags: ["autodocs"],
  args: {
    state: "done",
    size: "default",
    orientation: "horizontal",
  },
  argTypes: {
    state: {
      control: "select",
      options: ["idle", "uploading", "processing", "error", "done"],
    },
    size: {
      control: "select",
      options: ["default", "sm", "xs"],
    },
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
    },
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Attachment>;

export default meta;

type Story = StoryObj<typeof meta>;

function DefaultAttachmentDemo(args: React.ComponentProps<typeof Attachment>) {
  const { text } = useStoryLocale();

  return (
    <Attachment {...args} className="max-w-xs">
      <AttachmentMedia variant="icon">
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>architecture-spec.md</AttachmentTitle>
        <AttachmentDescription className="group-data-[state=error]/attachment:text-destructive">
          18.4 KB · Markdown
        </AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction
          aria-label={text("Remove architecture-spec.md", "移除 architecture-spec.md")}
        >
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  );
}

export const Default: Story = {
  render: (args) => <DefaultAttachmentDemo {...args} />,
};

function AttachmentStatesDemo() {
  const { text } = useStoryLocale();

  return (
    <div className="flex flex-wrap gap-3">
      <Attachment state="idle" className="w-56">
        <AttachmentMedia variant="icon">
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>draft-notes.txt</AttachmentTitle>
          <AttachmentDescription>
            <StoryText en="Queued" zh="排队中" />
          </AttachmentDescription>
        </AttachmentContent>
      </Attachment>

      <Attachment state="uploading" className="w-56">
        <AttachmentMedia variant="icon">
          <Loader2Icon className="animate-spin" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>bundle-report.json</AttachmentTitle>
          <AttachmentDescription>
            <StoryText en="Uploading 64%" zh="上传中 64%" />
          </AttachmentDescription>
        </AttachmentContent>
      </Attachment>

      <Attachment state="processing" className="w-56">
        <AttachmentMedia variant="icon">
          <ImageIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>screenshot.svg</AttachmentTitle>
          <AttachmentDescription>
            <StoryText en="Indexing" zh="索引中" />
          </AttachmentDescription>
        </AttachmentContent>
      </Attachment>

      <Attachment state="error" className="w-56">
        <AttachmentMedia variant="icon">
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>oversized.zip</AttachmentTitle>
          <AttachmentDescription className="group-data-[state=error]/attachment:text-destructive">
            <StoryText en="Exceeds 25 MB limit" zh="超出 25 MB 限制" />
          </AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction
            aria-label={text("Retry oversized.zip upload", "重试上传 oversized.zip")}
          >
            <RotateCwIcon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
    </div>
  );
}

export const States: Story = {
  render: () => <AttachmentStatesDemo />,
};

function AttachmentGroupVerticalDemo() {
  const { text } = useStoryLocale();

  return (
    <AttachmentGroup className="max-w-lg">
      <Attachment orientation="vertical">
        <AttachmentMedia variant="image">
          <img src={previewImageSvg} alt={text("UI snapshot preview", "UI 快照预览")} />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>snapshot.svg</AttachmentTitle>
          <AttachmentDescription>12 KB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label={text("Delete snapshot.svg", "删除 snapshot.svg")}>
            <Trash2Icon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>

      <Attachment orientation="vertical">
        <AttachmentMedia variant="icon">
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>tokens.json</AttachmentTitle>
          <AttachmentDescription>4.8 KB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label={text("Delete tokens.json", "删除 tokens.json")}>
            <Trash2Icon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>

      <Attachment orientation="vertical" size="sm">
        <AttachmentMedia variant="icon">
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>readme.md</AttachmentTitle>
          <AttachmentDescription>2.1 KB</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
    </AttachmentGroup>
  );
}

export const GroupAndVertical: Story = {
  render: () => <AttachmentGroupVerticalDemo />,
};

function InteractiveAttachmentDemo() {
  const { text } = useStoryLocale();
  const [previewCount, setPreviewCount] = React.useState(0);
  const [removed, setRemoved] = React.useState(false);

  if (removed) {
    return (
      <p data-testid="attachment-removed" className="text-sm text-muted-foreground">
        <StoryText en="Attachment removed" zh="附件已移除" />
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Attachment className="w-64">
        <AttachmentTrigger
          aria-label={text("Preview design-tokens.pdf", "预览 design-tokens.pdf")}
          onClick={() => setPreviewCount((count) => count + 1)}
        />
        <AttachmentMedia variant="image">
          <img src={previewImageSvg} alt={text("Design tokens cover", "设计令牌封面")} />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>design-tokens.pdf</AttachmentTitle>
          <AttachmentDescription>420 KB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction
            aria-label={text("Remove design-tokens.pdf", "移除 design-tokens.pdf")}
            onClick={() => setRemoved(true)}
          >
            <XIcon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <p data-testid="preview-count" className="text-xs text-muted-foreground" aria-live="polite">
        {text(`Previews opened: ${previewCount}`, `已打开预览：${previewCount}`)}
      </p>
    </div>
  );
}

export const Interactive: Story = {
  render: () => <InteractiveAttachmentDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const previewButton = canvas.getByRole("button", { name: "Preview design-tokens.pdf" });
    const removeButton = canvas.getByRole("button", { name: "Remove design-tokens.pdf" });

    await expect(previewButton).toBeVisible();
    await expect(removeButton).toBeVisible();
    await expect(canvas.getByTestId("preview-count")).toHaveTextContent("Previews opened: 0");

    await userEvent.click(previewButton);
    await expect(canvas.getByTestId("preview-count")).toHaveTextContent("Previews opened: 1");

    await userEvent.click(removeButton);
    await expect(canvas.getByTestId("attachment-removed")).toBeVisible();
  },
};
