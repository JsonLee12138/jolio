import type { UploadFileItem } from "./types";

const IMAGE_EXTENSION_RE = /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i;

export function formatFileSize(bytes?: number): string {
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
      const prefix = token.slice(0, -1);

      return mimeType.startsWith(prefix);
    }

    return mimeType === token;
  });
}

export interface FileValidationResult {
  accepted: File[];
  rejections: string[];
}

export function validateCandidateFiles(
  files: ReadonlyArray<File>,
  currentCount: number,
  options: {
    accept?: string;
    maxSize?: number;
    maxCount?: number;
    replaceSingle?: boolean;
  },
): FileValidationResult {
  const accepted: File[] = [];
  const rejections: string[] = [];
  const { accept, maxSize, maxCount, replaceSingle } = options;

  let remaining =
    maxCount === undefined
      ? Number.POSITIVE_INFINITY
      : replaceSingle
        ? maxCount
        : Math.max(0, maxCount - currentCount);

  for (const file of files) {
    if (!matchesAccept(file, accept)) {
      rejections.push(`${file.name}: unsupported file format`);
      continue;
    }

    if (maxSize !== undefined && file.size > maxSize) {
      rejections.push(`${file.name}: exceeds ${formatFileSize(maxSize)} limit`);
      continue;
    }

    if (remaining <= 0) {
      rejections.push(`${file.name}: maximum ${maxCount} file(s) allowed`);
      continue;
    }

    accepted.push(file);
    remaining -= 1;
  }

  return { accepted, rejections };
}

export function isImageFile(
  item: Pick<UploadFileItem, "type" | "name" | "url" | "previewUrl">,
): boolean {
  if (item.type?.startsWith("image/")) {
    return true;
  }

  return (
    IMAGE_EXTENSION_RE.test(item.name) ||
    Boolean(item.url && IMAGE_EXTENSION_RE.test(item.url)) ||
    Boolean(item.previewUrl && item.previewUrl.startsWith("data:image/"))
  );
}
