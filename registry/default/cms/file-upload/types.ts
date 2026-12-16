export type UploadFileStatus = "idle" | "uploading" | "done" | "error";

export type FileUploadVariant = "dropzone" | "list" | "image-card";

export interface UploadFileItem {
  uid: string;
  name: string;
  size?: number;
  type?: string;
  url?: string;
  previewUrl?: string;
  status: UploadFileStatus;
  progress?: number;
  error?: string;
  file?: File;
  response?: unknown;
}

export interface UploadRequestContext {
  onProgress: (percent: number) => void;
  signal: AbortSignal;
}

export type UploadHandler = (
  file: File,
  context: UploadRequestContext,
) => Promise<{ url?: string; response?: unknown } | void>;

export interface FileUploadProps {
  id?: string;
  variant?: FileUploadVariant;
  value?: ReadonlyArray<UploadFileItem>;
  defaultValue?: ReadonlyArray<UploadFileItem>;
  onChange?: (files: UploadFileItem[]) => void;
  onUpload?: UploadHandler;
  onRemove?: (file: UploadFileItem) => boolean | void | Promise<boolean | void>;
  accept?: string;
  multiple?: boolean;
  maxCount?: number;
  maxSize?: number;
  disabled?: boolean;
  label?: string;
  hint?: string;
  buttonText?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}
