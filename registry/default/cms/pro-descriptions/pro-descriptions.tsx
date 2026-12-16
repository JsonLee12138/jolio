"use client";

import * as React from "react";
import { CheckIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, isBoolean, isDataRecord, isNumber, isString, type DataValue } from "@/lib/utils";
import type { ProDescriptionEnumOption, ProDescriptionItem, ProDescriptionsProps } from "./types";

const GRID_COLS_CLASS: Record<1 | 2 | 3 | 4, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
};

const SPAN_CLASS_BY_COUNT = {
  1: "",
  2: "md:col-span-2",
  3: "md:col-span-2 lg:col-span-3",
  4: "md:col-span-2 lg:col-span-4",
} as const;

function getSpanClass(span: number): string {
  switch (span) {
    case 2:
      return SPAN_CLASS_BY_COUNT[2];
    case 3:
      return SPAN_CLASS_BY_COUNT[3];
    case 4:
      return SPAN_CLASS_BY_COUNT[4];
    default:
      return SPAN_CLASS_BY_COUNT[1];
  }
}

function isEnumOption(
  val: ProDescriptionEnumOption | React.ReactNode,
): val is ProDescriptionEnumOption {
  return typeof val === "object" && val !== null && !React.isValidElement(val) && "label" in val;
}

function formatScalarText(value: DataValue): string {
  if (isString(value)) {
    return value;
  }

  if (isNumber(value) || isBoolean(value)) {
    return String(value);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  return "";
}

function getNestedValue(data: DataValue | undefined, path: string | undefined): DataValue {
  if (!isDataRecord(data) || !path) {
    return undefined;
  }

  if (path in data) {
    return data[path];
  }

  if (!path.includes(".")) {
    return undefined;
  }

  return path.split(".").reduce<DataValue>((acc, seg) => {
    if (isDataRecord(acc) && seg in acc) {
      return acc[seg];
    }

    return undefined;
  }, data);
}

function CopyableValue({ text, children }: { text: string; children: React.ReactNode }) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = React.useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Clipboard may be restricted in non-HTTPS environments; still show transient feedback.
    }

    setCopied(true);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1500);
  }, [text]);

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      title={copied ? "Copied" : "Click to copy"}
      className={cn(
        "group/copy inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-sm text-left transition-colors",
        "hover:underline hover:decoration-dashed hover:decoration-muted-foreground/70 hover:underline-offset-4",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
      )}
    >
      <span className="truncate">{children}</span>
      {copied && (
        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-sm bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          <CheckIcon aria-hidden="true" className="size-3" />
          Copied
        </span>
      )}
    </button>
  );
}

export function ProDescriptions<TData = DataValue>({
  data,
  items,
  title,
  description,
  extra,
  variant = "bordered",
  layout = "horizontal",
  columns = 2,
  size = "default",
  loading = false,
  emptyText = "—",
  className,
}: ProDescriptionsProps<TData>) {
  const visibleItems = React.useMemo(() => items.filter((item) => !item.hidden), [items]);

  const cellPadding = size === "sm" ? "px-3 py-2 text-xs" : "px-4 py-3 text-sm";

  return (
    <section
      data-slot="pro-descriptions"
      data-variant={variant}
      data-layout={layout}
      className={cn("w-full space-y-3", className)}
    >
      {(title || description || extra) && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            {title && <h3 className="text-base font-medium text-foreground">{title}</h3>}
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
          {extra && <div className="flex shrink-0 items-center gap-2">{extra}</div>}
        </div>
      )}

      {loading ? (
        <div
          role="status"
          aria-label="Loading details"
          className={cn(
            "grid gap-3 rounded-xl border border-border bg-card p-4",
            GRID_COLS_CLASS[columns],
          )}
        >
          {Array.from({ length: columns * 2 }, (_, idx) => (
            <div key={idx} className="space-y-1.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-4 w-40" />
            </div>
          ))}
        </div>
      ) : (
        <dl
          className={cn(
            "grid",
            GRID_COLS_CLASS[columns],
            variant === "bordered"
              ? "overflow-hidden rounded-xl border border-border bg-card [&>*]:border-b [&>*]:border-border"
              : "gap-x-6 gap-y-4",
          )}
        >
          {visibleItems.map((item: ProDescriptionItem<TData>, idx) => {
            const key = item.key ?? item.dataIndex ?? `desc-${idx}`;
            // SAFETY: Row entities provide JSON/primitive property trees compatible with `DataValue`.
            const rawValue = getNestedValue(data as DataValue | undefined, item.dataIndex);
            const itemSpan = Math.min(Math.max(item.span ?? 1, 1), columns);
            const scalarKey = formatScalarText(rawValue);

            let renderedValue: React.ReactNode;

            if (item.render && data !== undefined) {
              renderedValue = item.render(rawValue, data);
            } else if (
              item.valueEnum &&
              rawValue !== undefined &&
              rawValue !== null &&
              scalarKey in item.valueEnum
            ) {
              const enumEntry = item.valueEnum[scalarKey];

              if (isEnumOption(enumEntry)) {
                renderedValue = (
                  <Badge variant={enumEntry.variant ?? "secondary"}>{enumEntry.label}</Badge>
                );
              } else {
                renderedValue = enumEntry;
              }
            } else if (rawValue === undefined || rawValue === null || rawValue === "") {
              renderedValue = (
                <span className="text-muted-foreground">{item.emptyText ?? emptyText}</span>
              );
            } else {
              renderedValue = scalarKey || null;
            }

            const copyString =
              item.copyText && data !== undefined ? item.copyText(rawValue, data) : scalarKey;

            const canCopy = Boolean(item.copyable && copyString.length > 0);

            const valueContent = canCopy ? (
              <CopyableValue text={copyString}>{renderedValue}</CopyableValue>
            ) : (
              renderedValue
            );

            if (variant === "bordered") {
              return (
                <div
                  key={key}
                  className={cn(
                    "grid min-w-0",
                    layout === "horizontal" ? "grid-cols-[minmax(7.5rem,32%)_1fr]" : "grid-cols-1",
                    columns > 1 && "md:border-r md:last:border-r-0",
                    getSpanClass(itemSpan),
                  )}
                >
                  <dt
                    className={cn(
                      "flex items-center bg-muted/40 font-medium text-muted-foreground",
                      layout === "horizontal"
                        ? "border-r border-border"
                        : "border-b border-border/60",
                      cellPadding,
                    )}
                  >
                    {item.label}
                  </dt>
                  <dd className={cn("min-w-0 break-words text-foreground", cellPadding)}>
                    {valueContent}
                  </dd>
                </div>
              );
            }

            return (
              <div
                key={key}
                className={cn(
                  "flex min-w-0",
                  layout === "horizontal" ? "items-baseline gap-2" : "flex-col gap-1",
                  getSpanClass(itemSpan),
                )}
              >
                <dt
                  className={cn(
                    "shrink-0 font-medium text-muted-foreground",
                    size === "sm" ? "text-xs" : "text-sm",
                    layout === "horizontal" && "after:content-[':']",
                  )}
                >
                  {item.label}
                </dt>
                <dd
                  className={cn(
                    "min-w-0 break-words text-foreground",
                    size === "sm" ? "text-xs" : "text-sm",
                  )}
                >
                  {valueContent}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}
