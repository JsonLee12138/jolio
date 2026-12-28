"use client";

import * as React from "react";
import { ArrowUpIcon, FileTextIcon, PaperclipIcon, SquareIcon, XIcon } from "lucide-react";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ai/attachment";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Tag, tagVariants, type TagProps } from "@/components/ui/tag";
import { isImeComposing, useComposition } from "@/hooks/use-composition";
import { cn } from "@/lib/utils";

export type PromptInputFileStatus = "idle" | "uploading" | "processing" | "error" | "done";

export type PromptInputStatus = "idle" | "submitted" | "streaming" | "error";

export interface PromptInputFileItem {
  id: string;
  file?: File;
  name: string;
  size?: number;
  type?: string;
  url?: string;
  previewUrl?: string;
  status?: PromptInputFileStatus;
  error?: string;
}

export interface PromptInputFileRejection {
  file: File;
  reason: "accept" | "max-size" | "max-files";
  message: string;
}

export interface PromptInputSubmitPayload {
  text: string;
  files: PromptInputFileItem[];
}

export interface PromptInputContextValue {
  text: string;
  setText: (value: string) => void;
  files: PromptInputFileItem[];
  addFiles: (incoming: FileList | ReadonlyArray<File>) => void;
  removeFile: (id: string) => void;
  clearFiles: () => void;
  openFileDialog: () => void;
  isDragging: boolean;
  disabled: boolean;
  status: PromptInputStatus;
  allowEmptySubmit: boolean;
  submitMode: "enter" | "mod-enter";
  enablePaste: boolean;
  onStop?: () => void;
  requestSubmit: () => void;
}

const PromptInputContext = React.createContext<PromptInputContextValue | null>(null);

function usePromptInput(): PromptInputContextValue {
  const ctx = React.useContext(PromptInputContext);

  if (!ctx) {
    throw new Error("usePromptInput must be used within a <PromptInput> component.");
  }

  return ctx;
}

function formatFileSize(bytes?: number): string {
  if (bytes === undefined || !Number.isFinite(bytes) || bytes < 0) {
    return "0 B";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const kb = bytes / 1024;

  if (kb < 1024) {
    return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  }

  const mb = kb / 1024;

  if (mb < 1024) {
    return `${mb.toFixed(mb >= 100 ? 0 : 1)} MB`;
  }

  const gb = mb / 1024;

  return `${gb.toFixed(1)} GB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept || !accept.trim()) {
    return true;
  }

  const tokens = accept
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);

  if (tokens.length === 0) {
    return true;
  }

  const fileName = file.name.toLowerCase();
  const mimeType = file.type.toLowerCase();

  return tokens.some((token) => {
    if (token === "*/*") {
      return true;
    }

    if (token.startsWith(".")) {
      return fileName.endsWith(token);
    }

    if (token.endsWith("/*")) {
      return mimeType.startsWith(token.slice(0, -1));
    }

    return mimeType === token;
  });
}

function hasDraggedFiles(event: React.DragEvent): boolean {
  return Array.from(event.dataTransfer.types).includes("Files");
}

function extractClipboardFiles(clipboardData: DataTransfer | null): File[] {
  if (!clipboardData) {
    return [];
  }

  if (clipboardData.files.length > 0) {
    return Array.from(clipboardData.files);
  }

  const collected: File[] = [];

  for (const item of Array.from(clipboardData.items)) {
    if (item.kind === "file") {
      const file = item.getAsFile();

      if (file) {
        collected.push(file);
      }
    }
  }

  return collected;
}

function isImageAttachment(item: PromptInputFileItem): boolean {
  return Boolean(item.type?.startsWith("image/") && (item.previewUrl ?? item.url));
}

function createFileId(): string {
  return crypto.randomUUID();
}

export interface PromptInputProps extends Omit<React.ComponentProps<"form">, "onSubmit"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  files?: ReadonlyArray<PromptInputFileItem>;
  defaultFiles?: ReadonlyArray<PromptInputFileItem>;
  onFilesChange?: (files: PromptInputFileItem[]) => void;
  onFilesReject?: (rejections: PromptInputFileRejection[]) => void;
  onSubmit?: (payload: PromptInputSubmitPayload, event: React.FormEvent<HTMLFormElement>) => void;
  onStop?: () => void;
  status?: PromptInputStatus;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxFileSize?: number;
  disabled?: boolean;
  allowEmptySubmit?: boolean;
  submitMode?: "enter" | "mod-enter";
  enableDrop?: boolean;
  enablePaste?: boolean;
  groupClassName?: string;
}

function PromptInput({
  className,
  groupClassName,
  value,
  defaultValue = "",
  onValueChange,
  files,
  defaultFiles = [],
  onFilesChange,
  onFilesReject,
  onSubmit,
  onStop,
  status = "idle",
  accept,
  multiple = true,
  maxFiles,
  maxFileSize,
  disabled = false,
  allowEmptySubmit = false,
  submitMode = "enter",
  enableDrop = true,
  enablePaste = true,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  children,
  ...props
}: PromptInputProps) {
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const dragDepthRef = React.useRef(0);
  const objectUrlsRef = React.useRef<Set<string>>(new Set());

  const [uncontrolledText, setUncontrolledText] = React.useState(defaultValue);

  const [uncontrolledFiles, setUncontrolledFiles] = React.useState<PromptInputFileItem[]>(() => [
    ...defaultFiles,
  ]);

  const [isDragging, setIsDragging] = React.useState(false);

  const isTextControlled = value !== undefined;
  const isFilesControlled = files !== undefined;

  const currentText = isTextControlled ? value : uncontrolledText;

  const currentFiles = React.useMemo(
    () => (isFilesControlled ? [...files] : uncontrolledFiles),
    [files, isFilesControlled, uncontrolledFiles],
  );

  const currentFilesRef = React.useRef(currentFiles);

  React.useEffect(() => {
    currentFilesRef.current = currentFiles;
  }, [currentFiles]);

  const revokeUrl = React.useCallback((url?: string) => {
    if (url && objectUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      objectUrlsRef.current.delete(url);
    }
  }, []);

  React.useEffect(() => {
    const ownedUrls = objectUrlsRef.current;

    return () => {
      for (const url of ownedUrls) {
        URL.revokeObjectURL(url);
      }

      ownedUrls.clear();
    };
  }, []);

  const setText = React.useCallback(
    (next: string) => {
      if (!isTextControlled) {
        setUncontrolledText(next);
      }

      onValueChange?.(next);
    },
    [isTextControlled, onValueChange],
  );

  const updateFiles = React.useCallback(
    (next: PromptInputFileItem[]) => {
      currentFilesRef.current = next;

      if (!isFilesControlled) {
        setUncontrolledFiles(next);
      }

      onFilesChange?.(next);
    },
    [isFilesControlled, onFilesChange],
  );

  const addFiles = React.useCallback(
    (incoming: FileList | ReadonlyArray<File>) => {
      if (disabled) {
        return;
      }

      const candidates = Array.from(incoming);

      if (candidates.length === 0) {
        return;
      }

      const existing = currentFilesRef.current;
      const accepted: PromptInputFileItem[] = [];
      const rejections: PromptInputFileRejection[] = [];

      let remaining =
        maxFiles === undefined ? Number.POSITIVE_INFINITY : Math.max(0, maxFiles - existing.length);

      for (const file of candidates) {
        if (!matchesAccept(file, accept)) {
          rejections.push({
            file,
            reason: "accept",
            message: `${file.name}: unsupported file format`,
          });
          continue;
        }

        if (maxFileSize !== undefined && file.size > maxFileSize) {
          rejections.push({
            file,
            reason: "max-size",
            message: `${file.name}: exceeds ${formatFileSize(maxFileSize)} limit`,
          });
          continue;
        }

        if (remaining <= 0) {
          rejections.push({
            file,
            reason: "max-files",
            message: `${file.name}: maximum ${maxFiles} file(s) allowed`,
          });
          continue;
        }

        let previewUrl: string | undefined;

        if (file.type.startsWith("image/")) {
          previewUrl = URL.createObjectURL(file);
          objectUrlsRef.current.add(previewUrl);
        }

        accepted.push({
          id: createFileId(),
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          previewUrl,
          status: "done",
        });

        remaining -= 1;
      }

      if (rejections.length > 0) {
        onFilesReject?.(rejections);
      }

      if (accepted.length > 0) {
        updateFiles([...existing, ...accepted]);
      }
    },
    [accept, disabled, maxFileSize, maxFiles, onFilesReject, updateFiles],
  );

  const removeFile = React.useCallback(
    (id: string) => {
      const existing = currentFilesRef.current;
      const target = existing.find((item) => item.id === id);

      if (target) {
        revokeUrl(target.previewUrl);
      }

      updateFiles(existing.filter((item) => item.id !== id));
    },
    [revokeUrl, updateFiles],
  );

  const clearFiles = React.useCallback(() => {
    for (const item of currentFilesRef.current) {
      revokeUrl(item.previewUrl);
    }

    updateFiles([]);
  }, [revokeUrl, updateFiles]);

  const openFileDialog = React.useCallback(() => {
    if (disabled) {
      return;
    }

    fileInputRef.current?.click();
  }, [disabled]);

  const requestSubmit = React.useCallback(() => {
    if (disabled || status === "submitted") {
      return;
    }

    formRef.current?.requestSubmit();
  }, [disabled, status]);

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.currentTarget.files) {
      addFiles(event.currentTarget.files);
    }

    event.currentTarget.value = "";
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (disabled || status === "submitted") {
      return;
    }

    const hasContent = currentText.trim().length > 0 || currentFiles.length > 0;

    if (!allowEmptySubmit && !hasContent) {
      return;
    }

    onSubmit?.({ text: currentText, files: currentFiles }, event);
  };

  const handleDragEnter = (event: React.DragEvent<HTMLFormElement>) => {
    onDragEnter?.(event);

    if (disabled || !enableDrop || !hasDraggedFiles(event)) {
      return;
    }

    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLFormElement>) => {
    onDragOver?.(event);

    if (disabled || !enableDrop || !hasDraggedFiles(event)) {
      return;
    }

    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDragLeave = (event: React.DragEvent<HTMLFormElement>) => {
    onDragLeave?.(event);

    if (disabled || !enableDrop) {
      return;
    }

    if (dragDepthRef.current > 0) {
      dragDepthRef.current -= 1;
    }

    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLFormElement>) => {
    onDrop?.(event);

    if (disabled || !enableDrop) {
      return;
    }

    dragDepthRef.current = 0;
    setIsDragging(false);

    if (event.dataTransfer.files.length > 0) {
      event.preventDefault();
      addFiles(event.dataTransfer.files);
    }
  };

  const contextValue = React.useMemo<PromptInputContextValue>(
    () => ({
      text: currentText,
      setText,
      files: currentFiles,
      addFiles,
      removeFile,
      clearFiles,
      openFileDialog,
      isDragging,
      disabled,
      status,
      allowEmptySubmit,
      submitMode,
      enablePaste,
      onStop,
      requestSubmit,
    }),
    [
      addFiles,
      allowEmptySubmit,
      clearFiles,
      currentFiles,
      currentText,
      disabled,
      enablePaste,
      isDragging,
      onStop,
      openFileDialog,
      removeFile,
      requestSubmit,
      setText,
      status,
      submitMode,
    ],
  );

  return (
    <PromptInputContext.Provider value={contextValue}>
      <form
        ref={formRef}
        data-slot="prompt-input"
        data-dragging={isDragging ? "true" : undefined}
        data-status={status}
        data-disabled={disabled ? "true" : undefined}
        onSubmit={handleFormSubmit}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn("group/prompt-input relative w-full min-w-0", className)}
        {...props}
      >
        <input
          ref={fileInputRef}
          type="file"
          data-slot="prompt-input-file-input"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleFileInputChange}
          className="sr-only"
        />
        <InputGroup
          className={cn(
            "relative h-auto flex-col items-stretch overflow-hidden rounded-xl bg-background shadow-xs transition-[border-color,box-shadow,background-color] has-disabled:bg-background has-disabled:opacity-100 group-data-[disabled=true]/prompt-input:bg-input/50 group-data-[disabled=true]/prompt-input:opacity-50 group-data-[dragging=true]/prompt-input:border-primary group-data-[dragging=true]/prompt-input:ring-3 group-data-[dragging=true]/prompt-input:ring-primary/20 dark:bg-card dark:has-disabled:bg-card dark:group-data-[disabled=true]/prompt-input:bg-input/80",
            groupClassName,
          )}
        >
          {children}
        </InputGroup>
      </form>
    </PromptInputContext.Provider>
  );
}

function PromptInputHeader({ className, ...props }: React.ComponentProps<typeof InputGroupAddon>) {
  return (
    <InputGroupAddon
      align="block-start"
      data-slot="prompt-input-header"
      className={cn(
        "flex-col items-stretch justify-start gap-2 px-3 pt-3 pb-0 has-[>*]:pb-1",
        className,
      )}
      {...props}
    />
  );
}

function PromptInputBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-body"
      className={cn("flex min-w-0 flex-col px-1", className)}
      {...props}
    />
  );
}

export type PromptInputTextareaProps = React.ComponentProps<typeof InputGroupTextarea>;

function PromptInputTextarea({
  className,
  value,
  defaultValue,
  disabled,
  onChange,
  onKeyDown,
  onCompositionStart,
  onCompositionEnd,
  onPaste,
  ...props
}: PromptInputTextareaProps) {
  const ctx = usePromptInput();
  const isDisabled = disabled ?? ctx.disabled;
  const resolvedValue = value ?? (defaultValue !== undefined ? undefined : ctx.text);

  const composition = useComposition<HTMLTextAreaElement>({
    onCompositionStart,
    onCompositionEnd,
    onKeyDown: (event) => {
      onKeyDown?.(event);

      if (event.defaultPrevented || isDisabled) {
        return;
      }

      if (event.key !== "Enter" || isImeComposing(event, composition.isComposingRef.current)) {
        return;
      }

      const shouldSubmit =
        ctx.submitMode === "mod-enter"
          ? event.metaKey || event.ctrlKey
          : !event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey;

      if (shouldSubmit) {
        event.preventDefault();
        ctx.requestSubmit();
      }
    },
  });

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (value === undefined) {
      ctx.setText(event.currentTarget.value);
    }

    onChange?.(event);
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    onPaste?.(event);

    if (event.defaultPrevented || isDisabled || !ctx.enablePaste) {
      return;
    }

    const pastedFiles = extractClipboardFiles(event.clipboardData);

    if (pastedFiles.length === 0) {
      return;
    }

    ctx.addFiles(pastedFiles);

    if (!event.clipboardData.getData("text/plain")) {
      event.preventDefault();
    }
  };

  return (
    <InputGroupTextarea
      data-slot="prompt-input-textarea"
      value={resolvedValue}
      defaultValue={value === undefined ? defaultValue : undefined}
      disabled={isDisabled}
      onChange={handleChange}
      onCompositionStart={composition.onCompositionStart}
      onCompositionEnd={composition.onCompositionEnd}
      onKeyDown={composition.onKeyDown}
      onPaste={handlePaste}
      className={cn("min-h-14 max-h-60 px-2.5 py-2.5 text-sm", className)}
      {...props}
    />
  );
}

function PromptInputFooter({ className, ...props }: React.ComponentProps<typeof InputGroupAddon>) {
  return (
    <InputGroupAddon
      align="block-end"
      data-slot="prompt-input-footer"
      className={cn("items-center justify-between gap-2 px-2.5 pt-1 pb-2.5", className)}
      {...props}
    />
  );
}

function PromptInputTools({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-tools"
      className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)}
      {...props}
    />
  );
}

function PromptInputTags({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-tags"
      role="group"
      className={cn("flex min-w-0 flex-wrap items-center gap-1.5", className)}
      {...props}
    />
  );
}

export interface PromptInputTagProps extends Omit<TagProps, "onClick"> {
  /** Toggle state for interactive mode/context tags rendered as a native `<button>`. */
  pressed?: boolean;
  /** Click handler; when provided (or when `pressed` is set), renders an interactive button tag. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

function PromptInputTag({
  className,
  variant = "outline",
  size = "default",
  pressed,
  disabled = false,
  onClick,
  children,
  ...props
}: PromptInputTagProps) {
  if (pressed !== undefined || onClick) {
    return (
      <button
        type="button"
        data-slot="prompt-input-tag"
        data-active={pressed ? "true" : undefined}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          tagVariants({ variant: pressed ? "primary" : variant, size }),
          "cursor-pointer outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
      >
        {children}
      </button>
    );
  }

  return (
    <Tag
      data-slot="prompt-input-tag"
      variant={variant}
      size={size}
      disabled={disabled}
      className={className}
      {...props}
    >
      {children}
    </Tag>
  );
}

export interface PromptInputAttachmentsProps extends React.ComponentProps<typeof AttachmentGroup> {
  renderItem?: (item: PromptInputFileItem, remove: () => void) => React.ReactNode;
}

function PromptInputAttachments({
  className,
  children,
  renderItem,
  ...props
}: PromptInputAttachmentsProps) {
  const { files, removeFile, disabled } = usePromptInput();

  if (children) {
    return (
      <AttachmentGroup
        data-slot="prompt-input-attachments"
        className={cn("gap-2 py-0.5", className)}
        {...props}
      >
        {children}
      </AttachmentGroup>
    );
  }

  if (files.length === 0) {
    return null;
  }

  return (
    <AttachmentGroup
      data-slot="prompt-input-attachments"
      className={cn("gap-2 py-0.5", className)}
      {...props}
    >
      {files.map((item) => {
        const handleRemove = () => removeFile(item.id);

        if (renderItem) {
          return <React.Fragment key={item.id}>{renderItem(item, handleRemove)}</React.Fragment>;
        }

        const isImage = isImageAttachment(item);

        const description =
          item.status === "error"
            ? (item.error ?? "Upload failed")
            : item.size !== undefined
              ? formatFileSize(item.size)
              : undefined;

        return (
          <Attachment key={item.id} state={item.status ?? "done"} size="sm" className="max-w-56">
            <AttachmentMedia variant={isImage ? "image" : "icon"}>
              {isImage ? (
                <img src={item.previewUrl ?? item.url} alt={item.name} />
              ) : (
                <FileTextIcon aria-hidden="true" />
              )}
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{item.name}</AttachmentTitle>
              {description ? <AttachmentDescription>{description}</AttachmentDescription> : null}
            </AttachmentContent>
            {!disabled ? (
              <AttachmentActions>
                <AttachmentAction aria-label={`Remove ${item.name}`} onClick={handleRemove}>
                  <XIcon aria-hidden="true" />
                </AttachmentAction>
              </AttachmentActions>
            ) : null}
          </Attachment>
        );
      })}
    </AttachmentGroup>
  );
}

function PromptInputFileTrigger({
  className,
  children,
  disabled,
  onClick,
  size = "icon-xs",
  variant = "ghost",
  "aria-label": ariaLabel = "Attach files",
  ...props
}: React.ComponentProps<typeof InputGroupButton>) {
  const ctx = usePromptInput();
  const isDisabled = disabled ?? ctx.disabled;

  return (
    <InputGroupButton
      type="button"
      data-slot="prompt-input-file-trigger"
      variant={variant}
      size={size}
      disabled={isDisabled}
      aria-label={ariaLabel}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          ctx.openFileDialog();
        }
      }}
      className={cn(className)}
      {...props}
    >
      {children ?? <PaperclipIcon aria-hidden="true" />}
    </InputGroupButton>
  );
}

function PromptInputSubmit({
  className,
  children,
  disabled,
  onClick,
  size = "icon-xs",
  variant = "default",
  "aria-label": ariaLabel,
  ...props
}: React.ComponentProps<typeof InputGroupButton>) {
  const ctx = usePromptInput();
  const isStreaming = ctx.status === "streaming" && Boolean(ctx.onStop);
  const isSubmitted = ctx.status === "submitted";
  const isEmpty = ctx.text.trim().length === 0 && ctx.files.length === 0;

  const isDisabled =
    disabled ??
    (ctx.disabled || (!isStreaming && !isSubmitted && !ctx.allowEmptySubmit && isEmpty));

  const resolvedAriaLabel =
    ariaLabel ??
    (isStreaming ? "Stop generating" : isSubmitted ? "Sending message" : "Send message");

  if (isStreaming) {
    return (
      <InputGroupButton
        type="button"
        data-slot="prompt-input-submit"
        data-status="streaming"
        variant={variant}
        size={size}
        disabled={disabled ?? ctx.disabled}
        aria-label={resolvedAriaLabel}
        onClick={(event) => {
          onClick?.(event);

          if (!event.defaultPrevented) {
            ctx.onStop?.();
          }
        }}
        className={cn("rounded-full", className)}
        {...props}
      >
        {children ?? <SquareIcon aria-hidden="true" className="size-3 fill-current" />}
      </InputGroupButton>
    );
  }

  return (
    <InputGroupButton
      type="submit"
      data-slot="prompt-input-submit"
      data-status={ctx.status}
      variant={variant}
      size={size}
      loading={isSubmitted}
      disabled={isDisabled}
      aria-label={resolvedAriaLabel}
      onClick={onClick}
      className={cn("rounded-full", className)}
      {...props}
    >
      {children ?? <ArrowUpIcon aria-hidden="true" />}
    </InputGroupButton>
  );
}

function PromptInputDropOverlay({ className, children, ...props }: React.ComponentProps<"div">) {
  const { isDragging } = usePromptInput();

  if (!isDragging) {
    return null;
  }

  return (
    <div
      data-slot="prompt-input-drop-overlay"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-xl border border-dashed border-primary bg-background/85 text-sm font-medium text-primary backdrop-blur-xs",
        className,
      )}
      {...props}
    >
      {children ?? "Drop files to attach"}
    </div>
  );
}

export {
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
  usePromptInput,
};
