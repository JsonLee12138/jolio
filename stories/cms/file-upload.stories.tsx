import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { FileUpload, type UploadFileItem, type UploadHandler } from "@/components/cms/file-upload";
import { useStoryLocale } from "../story-i18n";

const SAMPLE_SVG_THUMB =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%23171717'/%3E%3Ccircle cx='60' cy='50' r='22' fill='%23f5f5f5'/%3E%3Cpath d='M24 108c8-20 26-30 36-30s28 10 36 30' fill='%23a3a3a3'/%3E%3C/svg%3E";

const mockAsyncUpload: UploadHandler = async (file, { onProgress, signal }) => {
  for (const pct of [25, 65, 100]) {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    onProgress(pct);
    await new Promise((resolve) => setTimeout(resolve, 40));
  }

  return {
    url: `https://cdn.example.com/uploads/${encodeURIComponent(file.name)}`,
  };
};

const meta = {
  title: "CMS/FileUpload",
  component: FileUpload,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof FileUpload>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Dropzone: Story = {
  args: {
    variant: "dropzone",
    multiple: true,
    maxCount: 4,
    maxSize: 5 * 1024 * 1024,
    accept: ".pdf,.txt,.md,image/*",
    onUpload: mockAsyncUpload,
    defaultValue: [
      {
        uid: "existing-1",
        name: "architecture-spec.pdf",
        size: 384_200,
        type: "application/pdf",
        status: "done",
        url: "https://cdn.example.com/uploads/architecture-spec.pdf",
      },
    ],
  },
  render: (args) => (
    <div className="max-w-md">
      <FileUpload {...args} />
    </div>
  ),
};

export const ImageCardGrid: Story = {
  args: {
    variant: "image-card",
    accept: "image/*",
    multiple: true,
    maxCount: 4,
    defaultValue: [
      {
        uid: "img-1",
        name: "cover-banner.svg",
        size: 14_200,
        type: "image/svg+xml",
        previewUrl: SAMPLE_SVG_THUMB,
        url: SAMPLE_SVG_THUMB,
        status: "done",
      },
    ],
    onUpload: mockAsyncUpload,
  },
  render: (args) => (
    <div className="max-w-md">
      <FileUpload {...args} />
    </div>
  ),
};

export const CompactList: Story = {
  args: {
    variant: "list",
    multiple: true,
    maxSize: 2 * 1024 * 1024,
    buttonText: "Attach Asset",
    onUpload: mockAsyncUpload,
    defaultValue: [
      {
        uid: "list-1",
        name: "changelog.md",
        size: 8_192,
        type: "text/markdown",
        status: "done",
      },
    ],
  },
  render: function CompactListStory(args) {
    const { isZh } = useStoryLocale();

    return (
      <div className="max-w-md">
        <FileUpload
          {...args}
          buttonText={isZh && args.buttonText === "Attach Asset" ? "添加附件" : args.buttonText}
        />
      </div>
    );
  },
};

function ValidationAndRetryDemoInner({ isZh }: { isZh: boolean }) {
  const text = (en: string, zh: string) => (isZh ? zh : en);
  const attemptsRef = React.useRef<Record<string, number>>({});

  const [files, setFiles] = React.useState<UploadFileItem[]>([
    {
      uid: "fail-1",
      name: "report-draft.txt",
      size: 2048,
      type: "text/plain",
      status: "error",
      error: text("Network timeout", "网络超时"),
      file: new File(["draft report"], "report-draft.txt", { type: "text/plain" }),
    },
  ]);

  const handleUpload: UploadHandler = async (file, { onProgress }) => {
    const count = (attemptsRef.current[file.name] ?? 0) + 1;
    attemptsRef.current[file.name] = count;
    onProgress(50);
    await new Promise((resolve) => setTimeout(resolve, 60));

    if (count === 1 && file.name !== "report-draft.txt") {
      throw new Error(text("Simulated upload error", "模拟上传失败"));
    }

    onProgress(100);

    return { url: `https://cdn.example.com/${file.name}` };
  };

  return (
    <div className="max-w-md">
      <FileUpload
        variant="dropzone"
        multiple
        maxSize={1024 * 500}
        accept=".txt,.md"
        value={files}
        onChange={setFiles}
        onUpload={handleUpload}
      />
    </div>
  );
}

function ValidationAndRetryDemo() {
  const { locale, isZh } = useStoryLocale();

  return <ValidationAndRetryDemoInner key={locale} isZh={isZh} />;
}

export const ValidationAndRetry: Story = {
  args: {},
  render: () => <ValidationAndRetryDemo />,
};

export const Interactive: Story = {
  args: {},
  render: () => <ValidationAndRetryDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 1. Retry pre-seeded failed file
    await userEvent.click(canvas.getByRole("button", { name: "Retry report-draft.txt" }));
    await waitFor(() => {
      expect(canvas.queryByText("Network timeout")).not.toBeInTheDocument();
      expect(canvas.getByLabelText("Uploaded")).toBeVisible();
    });

    // 2. Upload valid file via hidden input
    const fileInput = canvasElement.querySelector('input[type="file"]');

    if (!(fileInput instanceof HTMLInputElement)) {
      throw new Error("Expected file upload HTMLInputElement");
    }

    const validFile = new File(["release notes content"], "notes.txt", { type: "text/plain" });
    await userEvent.upload(fileInput, validFile);

    await waitFor(() => {
      expect(canvas.getByText("notes.txt")).toBeVisible();
      expect(canvas.getByText("Simulated upload error")).toBeVisible();
    });

    // 3. Reject oversized file -> non-punitive inline alert
    const bigPayload = new Uint8Array(600 * 1024);
    const oversizedFile = new File([bigPayload], "huge.txt", { type: "text/plain" });
    await userEvent.upload(fileInput, oversizedFile);

    await waitFor(() => {
      const alert = canvas.getByRole("alert");
      expect(alert).toHaveTextContent(/huge\.txt: exceeds/i);
    });

    // 4. Remove uploaded item
    await userEvent.click(canvas.getByRole("button", { name: "Remove notes.txt" }));
    await waitFor(() => {
      expect(canvas.queryByText("notes.txt")).not.toBeInTheDocument();
    });
  },
};
