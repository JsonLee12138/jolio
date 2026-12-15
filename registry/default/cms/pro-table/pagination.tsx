"use client";

import * as React from "react";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ProTableLabels, ProTablePaginationState } from "./types";

export interface ProTablePaginationProps {
  pagination: ProTablePaginationState;
  pageSizeOptions?: number[];
  disabled?: boolean;
  labels: ProTableLabels;
  onChange: (next: ProTablePaginationState) => void;
}

type PageToken = number | "ellipsis-left" | "ellipsis-right";

function buildPageTokens(currentPage: number, pageCount: number): PageToken[] {
  if (pageCount <= 5) {
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }

  const tokens: PageToken[] = [1];
  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(pageCount - 1, currentPage + 1);

  if (windowStart > 2) {
    tokens.push("ellipsis-left");
  }
  for (let p = windowStart; p <= windowEnd; p += 1) {
    tokens.push(p);
  }
  if (windowEnd < pageCount - 1) {
    tokens.push("ellipsis-right");
  }
  tokens.push(pageCount);

  return tokens;
}

export function ProTablePagination({
  pagination,
  pageSizeOptions = [10, 20, 30, 50],
  disabled = false,
  labels,
  onChange,
}: ProTablePaginationProps): React.JSX.Element {
  const navId = React.useId();
  const safePageSize = Math.max(1, pagination.pageSize);
  const pageCount = Math.max(1, Math.ceil(pagination.total / safePageSize));
  const currentPage = Math.min(Math.max(1, pagination.page), pageCount);
  const start = pagination.total === 0 ? 0 : (currentPage - 1) * safePageSize + 1;
  const end = pagination.total === 0 ? 0 : Math.min(pagination.total, currentPage * safePageSize);

  const pageSizeItems = React.useMemo(
    () =>
      pageSizeOptions.map((size) => ({
        value: String(size),
        label: String(size),
      })),
    [pageSizeOptions],
  );

  const pageTokens = React.useMemo(
    () => buildPageTokens(currentPage, pageCount),
    [currentPage, pageCount],
  );

  const canPrevious = currentPage > 1 && !disabled;
  const canNext = currentPage < pageCount && !disabled;

  return (
    <div
      data-slot="pro-table-pagination"
      className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-4 py-3"
    >
      <div className="text-xs text-muted-foreground tabular-nums">
        {labels.pageSummary(currentPage, pageCount, pagination.total, start, end)}
      </div>
      <div className="flex flex-wrap items-center gap-4 lg:gap-6">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">{labels.rowsPerPage}</span>
          <Select
            items={pageSizeItems}
            disabled={disabled}
            value={String(safePageSize)}
            onValueChange={(value) => {
              if (value !== null) {
                const nextSize = Number(value);
                if (Number.isFinite(nextSize) && nextSize > 0) {
                  onChange({
                    ...pagination,
                    page: 1,
                    pageSize: nextSize,
                  });
                }
              }
            }}
          >
            <SelectTrigger className="h-7 w-18 text-xs tabular-nums" aria-label={labels.rowsPerPage}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent side="top">
              <SelectGroup>
                {pageSizeItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <Pagination aria-label={`Table pagination ${navId}`} className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={`#page-${Math.max(1, currentPage - 1)}`}
                aria-label={labels.previousPage}
                aria-disabled={!canPrevious || undefined}
                tabIndex={canPrevious ? undefined : -1}
                size="sm"
                className={cn(
                  "h-7 gap-1 px-2 text-xs",
                  !canPrevious && "pointer-events-none opacity-50",
                )}
                onClick={(event) => {
                  event.preventDefault();
                  if (canPrevious) {
                    onChange({ ...pagination, page: Math.max(1, currentPage - 1) });
                  }
                }}
              />
            </PaginationItem>

            {pageTokens.map((token) =>
              typeof token === "number" ? (
                <PaginationItem key={token}>
                  <PaginationLink
                    href={`#page-${token}`}
                    size="icon-sm"
                    isActive={token === currentPage}
                    aria-disabled={disabled || undefined}
                    tabIndex={disabled ? -1 : undefined}
                    className={cn(
                      "tabular-nums",
                      disabled && "pointer-events-none opacity-50",
                    )}
                    onClick={(event) => {
                      event.preventDefault();
                      if (!disabled && token !== currentPage) {
                        onChange({ ...pagination, page: token });
                      }
                    }}
                  >
                    {token}
                  </PaginationLink>
                </PaginationItem>
              ) : (
                <PaginationItem key={token}>
                  <PaginationEllipsis className="size-7" />
                </PaginationItem>
              ),
            )}

            <PaginationItem>
              <PaginationNext
                href={`#page-${Math.min(pageCount, currentPage + 1)}`}
                aria-label={labels.nextPage}
                aria-disabled={!canNext || undefined}
                tabIndex={canNext ? undefined : -1}
                size="sm"
                className={cn(
                  "h-7 gap-1 px-2 text-xs",
                  !canNext && "pointer-events-none opacity-50",
                )}
                onClick={(event) => {
                  event.preventDefault();
                  if (canNext) {
                    onChange({ ...pagination, page: Math.min(pageCount, currentPage + 1) });
                  }
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
