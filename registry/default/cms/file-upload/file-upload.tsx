"use client";

import * as React from "react";
import {
  CloudUploadIcon,
  EyeIcon,
  ImagePlusIcon,
  RefreshCwIcon,
  Trash2Icon,
  UploadIcon,
} from "@animateicons/react/lucide";
import { AlertCircleIcon, CheckCircle2Icon, FileIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { useAnimatedIcon, type AnimatedIconProps } from "@/hooks/use-animated-icon";
import { cn } from "@/lib/utils";
import type { FileUploadProps, UploadFileItem } from "./types";
import { formatFileSize, isImageFile, validateCandidateFiles } from "./utils";

function hasRandomUuid(target: Crypto): target is Crypto & { randomUUID: () => string } {
  return typeof target.randomUUID === "function";
}

function createUid(): string {
  if (typeof crypto !== "undefined" && hasRandomUuid(crypto)) {
    return crypto.randomUUID();
  }

  return `file-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function FileItemActionButton({
  disabled,
  ariaLabel,
  initial = false,
  hover = true,
  click = false,
  onClick,
  renderIcon,
}: {
  disabled?: boolean;
  ariaLabel: string;
  initial?: boolean;
  hover?: boolean;
  click?: boolean;
  onClick: () => void;
  renderIcon: (iconProps: AnimatedIconProps) => React.ReactNode;
}): React.JSX.Element {
  const iconAnim = useAnimatedIcon({ initial, hover, click, enabled: !disabled });

  return (
    <Button
      type="button"
      size="icon-xs"
      variant="ghost"
      disabled={disabled}
      aria-label={ariaLabel}
      {...iconAnim.getTriggerProps({ onClick })}
    >
      {renderIcon(iconAnim.iconProps)}
    </Button>
  );
}

export function FileUpload({
  id,
  variant = "dropzone",
  value,
  defaultValue = [],
  onChange,
  onUpload,
  onRemove,
  accept,
  multiple = false,
  maxCount,
  maxSize,
  disabled = false,
  label,
  hint,
  buttonText,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const [internalFiles, setInternalFiles] = React.useState<UploadFileItem[]>(() => [
    ...defaultValue,
  ]);

  const [rejectionErrors, setRejectionErrors] = React.useState<string[]>([]);
  const [isDragging, setIsDragging] = React.useState(false);
  const [previewItem, setPreviewItem] = React.useState<UploadFileItem | null>(null);

  const isControlled = value !== undefined;

  const activeFiles = React.useMemo(
    () => (isControlled ? [...value] : internalFiles),
    [internalFiles, isControlled, value],
  );

  const filesRef = React.useRef<UploadFileItem[]>(activeFiles);
  filesRef.current = activeFiles;

  const controllersRef = React.useRef<Map<string, AbortController>>(new Map());
  const objectUrlsRef = React.useRef<Map<string, string>>(new Map());

  React.useEffect(() => {
    const controllers = controllersRef.current;
    const objectUrls = objectUrlsRef.current;

    return () => {
      for (const controller of controllers.values()) {
        controller.abort();
      }

      controllers.clear();

      for (const url of objectUrls.values()) {
        URL.revokeObjectURL(url);
      }

      objectUrls.clear();
    };
  }, []);

  const commitFiles = React.useCallback(
    (next: UploadFileItem[]) => {
      filesRef.current = next;

      if (!isControlled) {
        setInternalFiles(next);
      }

      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const updateFileByUid = React.useCallback(
    (uid: string, updater: (item: UploadFileItem) => UploadFileItem) => {
      const next = filesRef.current.map((item) => (item.uid === uid ? updater(item) : item));
      commitFiles(next);
    },
    [commitFiles],
  );

  const startUpload = React.useCallback(
    async (item: UploadFileItem) => {
      if (!onUpload || !item.file) {
        return;
      }

      controllersRef.current.get(item.uid)?.abort();
      const controller = new AbortController();
      controllersRef.current.set(item.uid, controller);

      updateFileByUid(item.uid, (cur) => ({
        ...cur,
        status: "uploading",
        progress: 0,
        error: undefined,
      }));

      try {
        const result = await onUpload(item.file, {
          signal: controller.signal,
          onProgress: (percent) => {
            if (controller.signal.aborted) {
              return;
            }

            const clamped = Math.max(0, Math.min(100, Math.round(percent)));
            updateFileByUid(item.uid, (cur) => ({
              ...cur,
              progress: clamped,
            }));
          },
        });

        if (controller.signal.aborted) {
          return;
        }

        updateFileByUid(item.uid, (cur) => ({
          ...cur,
          status: "done",
          progress: 100,
          url: result?.url ?? cur.url ?? cur.previewUrl,
          response: result?.response,
          error: undefined,
        }));
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        const message = err instanceof Error ? err.message : "Upload failed";
        updateFileByUid(item.uid, (cur) => ({
          ...cur,
          status: "error",
          error: message,
        }));
      } finally {
        controllersRef.current.delete(item.uid);
      }
    },
    [onUpload, updateFileByUid],
  );

  const processSelectedFiles = React.useCallback(
    (rawFiles: File[]) => {
      if (disabled || rawFiles.length === 0) {
        return;
      }

      const replaceSingle = !multiple && (maxCount === undefined || maxCount === 1);

      const { accepted, rejections } = validateCandidateFiles(rawFiles, filesRef.current.length, {
        accept,
        maxSize,
        maxCount: replaceSingle ? 1 : maxCount,
        replaceSingle,
      });

      setRejectionErrors(rejections);

      if (accepted.length === 0) {
        return;
      }

      if (replaceSingle) {
        for (const oldItem of filesRef.current) {
          controllersRef.current.get(oldItem.uid)?.abort();
          controllersRef.current.delete(oldItem.uid);
          const url = objectUrlsRef.current.get(oldItem.uid);

          if (url) {
            URL.revokeObjectURL(url);
            objectUrlsRef.current.delete(oldItem.uid);
          }
        }
      }

      const newItems: UploadFileItem[] = accepted.map((file) => {
        const uid = createUid();
        let previewUrl: string | undefined;

        if (file.type.startsWith("image/")) {
          previewUrl = URL.createObjectURL(file);
          objectUrlsRef.current.set(uid, previewUrl);
        }

        return {
          uid,
          name: file.name,
          size: file.size,
          type: file.type,
          previewUrl,
          url: onUpload ? undefined : previewUrl,
          status: onUpload ? "uploading" : "done",
          progress: onUpload ? 0 : 100,
          file,
        };
      });

      const nextList = replaceSingle ? newItems : [...filesRef.current, ...newItems];
      commitFiles(nextList);

      if (onUpload) {
        for (const item of newItems) {
          void startUpload(item);
        }
      }
    },
    [accept, commitFiles, disabled, maxCount, maxSize, multiple, onUpload, startUpload],
  );

  const handleInputChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const selected = Array.from(event.target.files ?? []);
      event.target.value = "";
      processSelectedFiles(selected);
    },
    [processSelectedFiles],
  );

  const handleRemove = React.useCallback(
    async (item: UploadFileItem) => {
      if (disabled) {
        return;
      }

      if (onRemove) {
        const allowed = await onRemove(item);

        if (allowed === false) {
          return;
        }
      }

      controllersRef.current.get(item.uid)?.abort();
      controllersRef.current.delete(item.uid);

      const url = objectUrlsRef.current.get(item.uid);

      if (url) {
        URL.revokeObjectURL(url);
        objectUrlsRef.current.delete(item.uid);
      }

      commitFiles(filesRef.current.filter((entry) => entry.uid !== item.uid));
    },
    [commitFiles, disabled, onRemove],
  );

  const openPicker = React.useCallback(() => {
    if (!disabled) {
      inputRef.current?.click();
    }
  }, [disabled]);

  const defaultHintParts: string[] = [];

  if (accept) {
    defaultHintParts.push(accept);
  }

  if (maxSize !== undefined) {
    defaultHintParts.push(`up to ${formatFileSize(maxSize)}`);
  }

  if (maxCount !== undefined && maxCount > 1) {
    defaultHintParts.push(`max ${maxCount} files`);
  }

  const resolvedHint =
    hint ?? (defaultHintParts.length > 0 ? defaultHintParts.join(" · ") : undefined);

  const reachedMax = maxCount !== undefined && multiple && activeFiles.length >= maxCount;

  const triggerLabel = buttonText ?? (variant === "image-card" ? "Upload image" : "Choose file");

  const dropzoneIcon = useAnimatedIcon({
    initial: false,
    hover: true,
    enabled: !disabled && !reachedMax,
  });

  const dropUploadIcon = useAnimatedIcon({
    initial: false,
    hover: true,
    enabled: !(disabled || reachedMax),
  });

  const listUploadIcon = useAnimatedIcon({
    initial: false,
    hover: true,
    enabled: !(disabled || reachedMax),
  });

  const imageAddIcon = useAnimatedIcon({
    initial: false,
    hover: true,
    enabled: !disabled,
  });

  return (
    <div
      data-slot="file-upload"
      data-variant={variant}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid}
      className={cn("flex w-full flex-col gap-2.5", className)}
    >
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={handleInputChange}
      />

      {variant === "dropzone" && (
        <div
          onDragEnter={(event) => {
            event.preventDefault();

            if (!disabled && !reachedMax) {
              setIsDragging(true);
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();

            if (!disabled && !reachedMax) {
              setIsDragging(true);
            }
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);

            if (!disabled && !reachedMax) {
              processSelectedFiles(Array.from(event.dataTransfer.files ?? []));
            }
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-input bg-muted/20 px-4 py-6 text-center transition-colors",
            isDragging && "border-primary bg-primary/5",
            ariaInvalid && "border-destructive",
            disabled && "opacity-60",
          )}
          {...dropzoneIcon.triggerProps}
        >
          <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <CloudUploadIcon {...dropzoneIcon.iconProps} size={20} className="size-5" />
          </div>
          <div className="space-y-0.5">
            <div className="text-sm font-medium text-foreground">
              {label ?? "Drop files here or browse"}
            </div>
            {resolvedHint && <div className="text-xs text-muted-foreground">{resolvedHint}</div>}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || reachedMax}
            aria-label={ariaLabel ?? triggerLabel}
            onClick={openPicker}
            {...dropUploadIcon.triggerProps}
          >
            <UploadIcon {...dropUploadIcon.iconProps} size={14} className="size-3.5" />
            {triggerLabel}
          </Button>
        </div>
      )}

      {variant === "list" && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || reachedMax}
            aria-label={ariaLabel ?? triggerLabel}
            onClick={openPicker}
            {...listUploadIcon.triggerProps}
          >
            <UploadIcon {...listUploadIcon.iconProps} size={14} className="size-3.5" />
            {triggerLabel}
          </Button>
          {resolvedHint && <span className="text-xs text-muted-foreground">{resolvedHint}</span>}
        </div>
      )}

      {variant === "image-card" && (
        <div className="flex flex-wrap items-start gap-3">
          {activeFiles.map((item) => {
            const thumb = item.previewUrl ?? item.url;

            return (
              <div
                key={item.uid}
                className={cn(
                  "group relative flex size-24 flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/30",
                  item.status === "error" && "border-destructive bg-destructive/5",
                )}
              >
                {thumb ? (
                  <img src={thumb} alt={item.name} className="size-full object-cover" />
                ) : (
                  <FileIcon aria-hidden="true" className="size-6 text-muted-foreground" />
                )}

                {item.status === "uploading" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-background/80 p-2">
                    <Spinner className="size-4 text-primary" />
                    <span className="text-[11px] font-medium tabular-nums">
                      {item.progress ?? 0}%
                    </span>
                  </div>
                )}

                <div
                  className={cn(
                    "absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-background/85 px-1 py-1 opacity-0 backdrop-blur-xs transition-opacity",
                    "group-hover:opacity-100 group-focus-within:opacity-100",
                  )}
                >
                  {thumb && (
                    <FileItemActionButton
                      ariaLabel={`Preview ${item.name}`}
                      onClick={() => setPreviewItem(item)}
                      renderIcon={(iconProps) => (
                        <EyeIcon {...iconProps} size={14} className="size-3.5" />
                      )}
                    />
                  )}
                  {item.status === "error" && item.file && onUpload && (
                    <FileItemActionButton
                      ariaLabel={`Retry ${item.name}`}
                      initial
                      hover={false}
                      click
                      onClick={() => void startUpload(item)}
                      renderIcon={(iconProps) => (
                        <RefreshCwIcon {...iconProps} size={14} className="size-3.5" />
                      )}
                    />
                  )}
                  <FileItemActionButton
                    disabled={disabled}
                    ariaLabel={`Remove ${item.name}`}
                    onClick={() => void handleRemove(item)}
                    renderIcon={(iconProps) => (
                      <Trash2Icon {...iconProps} size={14} className="size-3.5 text-destructive" />
                    )}
                  />
                </div>
              </div>
            );
          })}

          {!reachedMax && (
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              aria-label={ariaLabel ?? triggerLabel}
              onClick={openPicker}
              className="flex size-24 flex-col items-center justify-center gap-1 rounded-xl border-dashed p-2 text-xs text-muted-foreground hover:text-foreground"
              {...imageAddIcon.triggerProps}
            >
              <ImagePlusIcon {...imageAddIcon.iconProps} size={20} className="size-5" />
              <span className="line-clamp-1">{triggerLabel}</span>
            </Button>
          )}
        </div>
      )}

      {rejectionErrors.length > 0 && (
        <div
          role="alert"
          className="flex flex-col gap-1 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {rejectionErrors.map((err, idx) => (
            <div key={`${err}-${idx}`} className="flex items-center gap-1.5">
              <AlertCircleIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <span>{err}</span>
            </div>
          ))}
        </div>
      )}

      {variant !== "image-card" && activeFiles.length > 0 && (
        <ul className="flex flex-col gap-2">
          {activeFiles.map((item) => {
            const canPreview = isImageFile(item) && Boolean(item.previewUrl ?? item.url);

            return (
              <li
                key={item.uid}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2 text-sm",
                  item.status === "error" && "border-destructive/50 bg-destructive/5",
                )}
              >
                <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground">
                  {canPreview ? (
                    <img
                      src={item.previewUrl ?? item.url}
                      alt={item.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <FileIcon aria-hidden="true" className="size-4" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium text-foreground">{item.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {item.size !== undefined ? formatFileSize(item.size) : null}
                    </span>
                  </div>

                  {item.status === "uploading" && (
                    <Progress
                      value={item.progress ?? 0}
                      aria-label={`Uploading ${item.name}`}
                      className="gap-1"
                    />
                  )}

                  {item.status === "error" && (
                    <div className="flex items-center gap-1 text-xs text-destructive">
                      <AlertCircleIcon aria-hidden="true" className="size-3 shrink-0" />
                      <span className="truncate">{item.error ?? "Upload failed"}</span>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {item.status === "done" && (
                    <CheckCircle2Icon
                      aria-label="Uploaded"
                      className="size-4 text-emerald-600 dark:text-emerald-400"
                    />
                  )}
                  {canPreview && (
                    <FileItemActionButton
                      ariaLabel={`Preview ${item.name}`}
                      onClick={() => setPreviewItem(item)}
                      renderIcon={(iconProps) => (
                        <EyeIcon {...iconProps} size={14} className="size-3.5" />
                      )}
                    />
                  )}
                  {item.status === "error" && item.file && onUpload && (
                    <FileItemActionButton
                      ariaLabel={`Retry ${item.name}`}
                      initial
                      hover={false}
                      click
                      onClick={() => void startUpload(item)}
                      renderIcon={(iconProps) => (
                        <RefreshCwIcon {...iconProps} size={14} className="size-3.5" />
                      )}
                    />
                  )}
                  <FileItemActionButton
                    disabled={disabled}
                    ariaLabel={`Remove ${item.name}`}
                    onClick={() => void handleRemove(item)}
                    renderIcon={(iconProps) => (
                      <Trash2Icon
                        {...iconProps}
                        size={14}
                        className="size-3.5 text-muted-foreground hover:text-destructive"
                      />
                    )}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        open={previewItem !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) {
            setPreviewItem(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{previewItem?.name ?? "Image preview"}</DialogTitle>
            <DialogDescription>
              {previewItem?.size !== undefined ? formatFileSize(previewItem.size) : "File preview"}
            </DialogDescription>
          </DialogHeader>
          {previewItem && (previewItem.previewUrl ?? previewItem.url) && (
            <div className="overflow-hidden rounded-lg border border-border bg-muted/30">
              <img
                src={previewItem.previewUrl ?? previewItem.url}
                alt={previewItem.name}
                className="max-h-[60vh] w-full object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
