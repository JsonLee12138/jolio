"use client";

import * as React from "react";
import {
  ArrowDownIcon,
  ArrowLeftToLineIcon,
  ArrowRightToLineIcon,
  ArrowUpIcon,
  Columns3Icon,
  RotateCcwIcon,
} from "@animateicons/react/lucide";
import type { Column, ColumnOrderState, ColumnPinningState, Table } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAnimatedIcon, type AnimatedIconProps } from "@/hooks/use-animated-icon";
import { cn, isString } from "@/lib/utils";
import type { ProTableLabels } from "./types";

export interface ProTableColumnSettingProps<TData> {
  table: Table<TData>;
  labels: ProTableLabels;
  disabled?: boolean;
  icon?: React.ReactNode;
  columnOrder: ColumnOrderState;
  columnPinning: ColumnPinningState;
  onOrderChange: (nextOrder: ColumnOrderState) => void;
  onPinningChange: (nextPinning: ColumnPinningState) => void;
  onReset: () => void;
}

function getConfigurableTitle<TData>(column: Column<TData, unknown>): string {
  const metaTitle = column.columnDef.meta?.title;

  if (metaTitle) return metaTitle;

  if (isString(column.columnDef.header) && column.columnDef.header.trim().length > 0) {
    return column.columnDef.header;
  }

  return column.id;
}

function isConfigurableColumn<TData>(column: Column<TData, unknown>): boolean {
  if (column.id === "__select__" || column.id === "__expand__") return false;

  if (column.columnDef.meta?.hideInTable) return false;

  if (column.columnDef.meta?.hideInSetting) return false;

  return column.getCanHide();
}

function ColumnRowActionButton({
  disabled,
  ariaLabel,
  ariaPressed,
  className,
  onClick,
  renderIcon,
}: {
  disabled?: boolean;
  ariaLabel: string;
  ariaPressed?: boolean;
  className?: string;
  onClick: () => void;
  renderIcon: (iconProps: AnimatedIconProps) => React.ReactNode;
}): React.JSX.Element {
  const iconAnim = useAnimatedIcon({ initial: true, hover: true, enabled: !disabled });

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      disabled={disabled}
      aria-pressed={ariaPressed}
      aria-label={ariaLabel}
      onClick={onClick}
      className={className}
      {...iconAnim.triggerProps}
    >
      {renderIcon(iconAnim.iconProps)}
    </Button>
  );
}

export function ProTableColumnSetting<TData>({
  table,
  labels,
  disabled = false,
  icon,
  columnOrder,
  columnPinning,
  onOrderChange,
  onPinningChange,
  onReset,
}: ProTableColumnSettingProps<TData>): React.JSX.Element {
  const triggerIcon = useAnimatedIcon({ initial: true, hover: true, enabled: !disabled });
  const resetIcon = useAnimatedIcon({ initial: true, hover: false, click: true });
  const allLeafColumns = table.getAllLeafColumns();

  const orderedLeafIds = React.useMemo(() => {
    const rawIds = allLeafColumns.map((col) => col.id);

    if (columnOrder.length === 0) return rawIds;
    const rawSet = new Set(rawIds);
    const ordered = columnOrder.filter((id) => rawSet.has(id));
    const orderedSet = new Set(ordered);

    for (const id of rawIds) {
      if (!orderedSet.has(id)) {
        ordered.push(id);
      }
    }

    return ordered;
  }, [allLeafColumns, columnOrder]);

  const columnById = React.useMemo(() => {
    const map = new Map<string, Column<TData, unknown>>();

    for (const col of allLeafColumns) {
      map.set(col.id, col);
    }

    return map;
  }, [allLeafColumns]);

  const configurableColumns = React.useMemo(() => {
    const list: Column<TData, unknown>[] = [];

    for (const id of orderedLeafIds) {
      const col = columnById.get(id);

      if (col && isConfigurableColumn(col)) {
        list.push(col);
      }
    }

    return list;
  }, [columnById, orderedLeafIds]);

  const visibleCount = configurableColumns.filter((col) => col.getIsVisible()).length;
  const totalCount = configurableColumns.length;
  const allVisible = totalCount > 0 && visibleCount === totalCount;
  const someVisible = visibleCount > 0 && visibleCount < totalCount;

  const handleToggleAll = (checked: boolean) => {
    const nextVisibility = { ...table.getState().columnVisibility };

    for (const col of configurableColumns) {
      nextVisibility[col.id] = checked;
    }

    table.setColumnVisibility(nextVisibility);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= configurableColumns.length) return;
    const currentCol = configurableColumns[index];
    const targetCol = configurableColumns[targetIndex];

    if (!currentCol || !targetCol) return;

    const nextOrder = [...orderedLeafIds];
    const posA = nextOrder.indexOf(currentCol.id);
    const posB = nextOrder.indexOf(targetCol.id);

    if (posA === -1 || posB === -1) return;
    nextOrder[posA] = targetCol.id;
    nextOrder[posB] = currentCol.id;
    onOrderChange(nextOrder);
  };

  const handleTogglePin = (columnId: string, side: "left" | "right") => {
    const left = (columnPinning.left ?? []).filter((id) => id !== columnId);
    const right = (columnPinning.right ?? []).filter((id) => id !== columnId);

    const isAlreadyPinnedOnSide =
      side === "left"
        ? (columnPinning.left ?? []).includes(columnId)
        : (columnPinning.right ?? []).includes(columnId);

    if (!isAlreadyPinnedOnSide) {
      if (side === "left") {
        left.push(columnId);
      } else {
        right.unshift(columnId);
      }
    }

    onPinningChange({
      ...(left.length > 0 ? { left } : undefined),
      ...(right.length > 0 ? { right } : undefined),
    });
  };

  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled={disabled}
                  aria-label={labels.columnSetting}
                  {...triggerIcon.triggerProps}
                />
              }
            />
          }
        >
          {icon ?? <Columns3Icon {...triggerIcon.iconProps} size={16} className="size-4" />}
        </TooltipTrigger>
        <TooltipContent>{labels.columnSetting}</TooltipContent>
      </Tooltip>
      <PopoverContent
        align="end"
        aria-label={labels.columnSetting}
        className="w-76 overflow-hidden p-0"
      >
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <Checkbox
              checked={allVisible}
              indeterminate={someVisible}
              onCheckedChange={(value) => handleToggleAll(Boolean(value))}
              aria-label={labels.selectAllColumns}
            />
            <span>{labels.selectAllColumns}</span>
            <span className="text-xs font-normal text-muted-foreground tabular-nums">
              ({visibleCount}/{totalCount})
            </span>
          </label>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-muted-foreground hover:text-foreground"
            {...resetIcon.getTriggerProps({ onClick: onReset })}
          >
            <RotateCcwIcon {...resetIcon.iconProps} size={12} className="size-3" />
            <span>{labels.resetColumns}</span>
          </Button>
        </div>
        <Separator />
        <ScrollArea className="overflow-hidden [&>[data-slot=scroll-area-viewport]]:max-h-64">
          <div className="flex flex-col gap-0.5 p-1.5">
            {configurableColumns.map((column, index) => {
              const title = getConfigurableTitle(column);
              const pinned = column.getIsPinned();
              const isFirst = index === 0;
              const isLast = index === configurableColumns.length - 1;

              return (
                <div
                  key={column.id}
                  data-slot="pro-table-column-setting-item"
                  className="group flex items-center justify-between gap-2 rounded-md px-2 py-1.5 hover:bg-muted/60"
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm">
                    <Checkbox
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) => column.toggleVisibility(Boolean(value))}
                      aria-label={title}
                    />
                    <span className="truncate">{title}</span>
                  </label>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <ColumnRowActionButton
                      disabled={isFirst}
                      ariaLabel={`${labels.moveUp}: ${title}`}
                      onClick={() => handleMove(index, -1)}
                      renderIcon={(iconProps) => (
                        <ArrowUpIcon {...iconProps} size={12} className="size-3" />
                      )}
                    />
                    <ColumnRowActionButton
                      disabled={isLast}
                      ariaLabel={`${labels.moveDown}: ${title}`}
                      onClick={() => handleMove(index, 1)}
                      renderIcon={(iconProps) => (
                        <ArrowDownIcon {...iconProps} size={12} className="size-3" />
                      )}
                    />
                    <ColumnRowActionButton
                      ariaPressed={pinned === "left"}
                      ariaLabel={`${pinned === "left" ? labels.unpin : labels.pinLeft}: ${title}`}
                      onClick={() => handleTogglePin(column.id, "left")}
                      className={cn(pinned === "left" && "bg-accent text-accent-foreground")}
                      renderIcon={(iconProps) => (
                        <ArrowLeftToLineIcon {...iconProps} size={12} className="size-3" />
                      )}
                    />
                    <ColumnRowActionButton
                      ariaPressed={pinned === "right"}
                      ariaLabel={`${pinned === "right" ? labels.unpin : labels.pinRight}: ${title}`}
                      onClick={() => handleTogglePin(column.id, "right")}
                      className={cn(pinned === "right" && "bg-accent text-accent-foreground")}
                      renderIcon={(iconProps) => (
                        <ArrowRightToLineIcon {...iconProps} size={12} className="size-3" />
                      )}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
