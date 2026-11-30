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
} from "@/components/ui/attachment";

const previewImageSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='10' fill='%231a6cc4'/%3E%3Ccircle cx='28' cy='28' r='8' fill='%23ffffff'/%3E%3Cpath d='M12 62l18-20 12 12 10-12 16 20H12z' fill='%23ffffff'/%3E%3C/svg%3E";

const meta = {
  title: "UI/Attachment",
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

export const Default: Story = {
  render: (args) => (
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
        <AttachmentAction aria-label="Remove architecture-spec.md">
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Attachment state="idle" className="w-56">
        <AttachmentMedia variant="icon">
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>draft-notes.txt</AttachmentTitle>
          <AttachmentDescription>Queued</AttachmentDescription>
        </AttachmentContent>
      </Attachment>

      <Attachment state="uploading" className="w-56">
        <AttachmentMedia variant="icon">
          <Loader2Icon className="animate-spin" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>bundle-report.json</AttachmentTitle>
          <AttachmentDescription>Uploading 64%</AttachmentDescription>
        </AttachmentContent>
      </Attachment>

      <Attachment state="processing" className="w-56">
        <AttachmentMedia variant="icon">
          <ImageIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>screenshot.svg</AttachmentTitle>
          <AttachmentDescription>Indexing</AttachmentDescription>
        </AttachmentContent>
      </Attachment>

      <Attachment state="error" className="w-56">
        <AttachmentMedia variant="icon">
          <FileTextIcon />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>oversized.zip</AttachmentTitle>
          <AttachmentDescription className="group-data-[state=error]/attachment:text-destructive">
            Exceeds 25 MB limit
          </AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Retry oversized.zip upload">
            <RotateCwIcon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
    </div>
  ),
};

export const GroupAndVertical: Story = {
  render: () => (
    <AttachmentGroup className="max-w-lg">
      <Attachment orientation="vertical">
        <AttachmentMedia variant="image">
          <img src={previewImageSvg} alt="UI snapshot preview" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>snapshot.svg</AttachmentTitle>
          <AttachmentDescription>12 KB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Delete snapshot.svg">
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
          <AttachmentAction aria-label="Delete tokens.json">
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
  ),
};

function InteractiveAttachmentDemo() {
  const [previewCount, setPreviewCount] = React.useState(0);
  const [removed, setRemoved] = React.useState(false);

  if (removed) {
    return (
      <p data-testid="attachment-removed" className="text-sm text-muted-foreground">
        Attachment removed
      </p>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Attachment className="w-64">
        <AttachmentTrigger
          aria-label="Preview design-tokens.pdf"
          onClick={() => setPreviewCount((count) => count + 1)}
        />
        <AttachmentMedia variant="image">
          <img src={previewImageSvg} alt="Design tokens cover" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>design-tokens.pdf</AttachmentTitle>
          <AttachmentDescription>420 KB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Remove design-tokens.pdf" onClick={() => setRemoved(true)}>
            <XIcon />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <p data-testid="preview-count" className="text-xs text-muted-foreground" aria-live="polite">
        Previews opened: {previewCount}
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
