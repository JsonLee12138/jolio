"use client";

import * as React from "react";
import { ChevronDownIcon, XIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tag } from "@/components/ui/tag";
import { Tree, buildTreeIndex } from "@/components/ui/tree";
import { cn, isString } from "@/lib/utils";
import type { TreeSelectProps, TreeSelectValue } from "./types";

function normalizeKeys(value: TreeSelectValue, multiple: boolean): string[] {
  if (Array.isArray(value)) {
    return multiple ? value : value.slice(0, 1);
  }

  if (isString(value) && value.length > 0) {
    return [value];
  }

  return [];
}

export function TreeSelect({
  id,
  data,
  multiple = false,
  checkStrictly = false,
  value,
  defaultValue,
  onChange,
  placeholder = "Select option...",
  searchPlaceholder = "Search...",
  searchable = true,
  clearable = true,
  maxTagCount = 2,
  showPath = false,
  defaultExpandAll = true,
  disabled = false,
  emptyText = "No matching items",
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: TreeSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [internalValue, setInternalValue] = React.useState<TreeSelectValue>(defaultValue);
  const [isHovered, setIsHovered] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const isControlled = value !== undefined;
  const activeValue = isControlled ? value : internalValue;

  const selectedList = React.useMemo(
    () => normalizeKeys(activeValue, multiple),
    [activeValue, multiple],
  );

  const index = React.useMemo(() => buildTreeIndex(data), [data]);

  const emitChange = React.useCallback(
    (nextKeys: string[]) => {
      const nextValue: string | string[] = multiple ? nextKeys : (nextKeys[0] ?? "");

      if (!isControlled) {
        setInternalValue(nextValue);
      }

      onChange?.(nextValue);
    },
    [isControlled, multiple, onChange],
  );

  const handleOpenChange = React.useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      setSearchQuery("");
    }
  }, []);

  const handleClear = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setIsHovered(false);
      emitChange([]);
    },
    [emitChange],
  );

  const handleRemoveTag = React.useCallback(
    (targetId: string) => {
      if (disabled) {
        return;
      }

      emitChange(selectedList.filter((item) => item !== targetId));
    },
    [disabled, emitChange, selectedList],
  );

  const displayItems = React.useMemo(
    () =>
      selectedList.map((key) => {
        const entry = index.byId.get(key);

        if (!entry) {
          return { id: key, text: key };
        }

        return {
          id: key,
          text: showPath ? entry.pathLabels.join(" / ") : entry.node.label,
        };
      }),
    [index, selectedList, showPath],
  );

  const showClear = clearable && !disabled && selectedList.length > 0;
  const visibleTags = displayItems.slice(0, maxTagCount);
  const overflowCount = Math.max(0, displayItems.length - visibleTags.length);

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <div
        ref={containerRef}
        data-slot="tree-select"
        data-hovered={showClear && isHovered ? "true" : undefined}
        onPointerEnter={
          showClear
            ? (event) => {
                if (event.pointerType !== "touch") {
                  setIsHovered(true);
                }
              }
            : undefined
        }
        onPointerLeave={
          showClear
            ? () => {
                setIsHovered(false);
              }
            : undefined
        }
        className={cn(
          "group/clearable relative flex w-full items-center",
          multiple &&
            cn(
              "min-h-8 gap-1.5 rounded-lg border border-input bg-transparent py-1 pr-2 pl-2.5 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 dark:bg-input/30 dark:hover:bg-input/50",
              displayItems.length > 0 && "pl-1",
              disabled && "pointer-events-none cursor-not-allowed opacity-50",
              ariaInvalid &&
                "border-destructive ring-3 ring-destructive/20 dark:border-destructive/50 dark:ring-destructive/40",
            ),
          className,
        )}
      >
        {multiple ? (
          <>
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
              {visibleTags.map((item) => (
                <Tag
                  key={item.id}
                  removable={!disabled}
                  disabled={disabled}
                  removeLabel={`Remove ${item.text}`}
                  onRemove={() => handleRemoveTag(item.id)}
                  className="max-w-40"
                >
                  <span className="truncate">{item.text}</span>
                </Tag>
              ))}
              {overflowCount > 0 && (
                <Tag
                  data-slot="tree-select-tag-overflow"
                  size="sm"
                  variant="default"
                  removable={false}
                  className="bg-muted/70 text-muted-foreground"
                >
                  +{overflowCount}
                </Tag>
              )}
              <PopoverTrigger
                render={
                  <button
                    id={id}
                    type="button"
                    role="combobox"
                    aria-expanded={open}
                    aria-haspopup="tree"
                    aria-label={ariaLabel}
                    aria-labelledby={ariaLabelledBy}
                    aria-describedby={ariaDescribedBy}
                    aria-invalid={ariaInvalid}
                    disabled={disabled}
                    className="group/tree-select-trigger inline-flex min-h-5 min-w-6 flex-1 items-center justify-between gap-1 text-left font-normal outline-none"
                  />
                }
              >
                {displayItems.length === 0 ? (
                  <span className="truncate text-muted-foreground">{placeholder}</span>
                ) : (
                  <span className="sr-only">
                    {displayItems.map((item) => item.text).join(", ")}
                  </span>
                )}
                <span
                  data-slot="tree-select-chevron"
                  aria-hidden="true"
                  className={cn(
                    buttonVariants({ variant: "plain", size: "icon-xs" }),
                    "pointer-events-none ml-auto size-5 rounded-sm transition-opacity duration-150 group-hover/tree-select-trigger:text-foreground [&_svg:not([class*='size-'])]:size-4",
                    showClear &&
                      "group-hover/clearable:opacity-0 group-focus-within/clearable:opacity-0 group-data-[hovered=true]/clearable:opacity-0 [@media(hover:none)]:opacity-0",
                  )}
                >
                  <ChevronDownIcon
                    className={cn("transition-transform duration-150", open && "rotate-180")}
                  />
                </span>
              </PopoverTrigger>
            </div>
          </>
        ) : (
          <PopoverTrigger
            render={
              <button
                id={id}
                type="button"
                role="combobox"
                aria-expanded={open}
                aria-haspopup="tree"
                aria-label={ariaLabel}
                aria-labelledby={ariaLabelledBy}
                aria-describedby={ariaDescribedBy}
                aria-invalid={ariaInvalid}
                disabled={disabled}
                className="group/tree-select-trigger inline-flex min-h-8 w-full items-center justify-between gap-2 rounded-lg border border-input bg-transparent py-1 pr-2 pl-2.5 text-left text-sm font-normal whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
              />
            }
          >
            <span className="flex min-w-0 flex-1 items-center gap-1">
              {displayItems.length === 0 ? (
                <span className="truncate text-muted-foreground">{placeholder}</span>
              ) : (
                <span className="truncate text-foreground">{displayItems[0]?.text}</span>
              )}
            </span>
            <span
              data-slot="tree-select-chevron"
              aria-hidden="true"
              className={cn(
                buttonVariants({ variant: "plain", size: "icon-xs" }),
                "pointer-events-none size-5 rounded-sm transition-opacity duration-150 group-hover/tree-select-trigger:text-foreground [&_svg:not([class*='size-'])]:size-4",
                showClear &&
                  "group-hover/clearable:opacity-0 group-focus-within/clearable:opacity-0 group-data-[hovered=true]/clearable:opacity-0 [@media(hover:none)]:opacity-0",
              )}
            >
              <ChevronDownIcon
                className={cn("transition-transform duration-150", open && "rotate-180")}
              />
            </span>
          </PopoverTrigger>
        )}

        {showClear && (
          <Button
            type="button"
            variant="plain"
            size="icon-xs"
            data-slot="tree-select-clear"
            aria-label="Clear selection"
            onClick={handleClear}
            className="pointer-events-none absolute inset-y-0 right-2 z-10 my-auto size-5 rounded-sm opacity-0 focus-visible:ring-1 group-hover/clearable:pointer-events-auto group-hover/clearable:opacity-100 group-focus-within/clearable:pointer-events-auto group-focus-within/clearable:opacity-100 group-data-[hovered=true]/clearable:pointer-events-auto group-data-[hovered=true]/clearable:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100 [&_svg:not([class*='size-'])]:size-3.5"
          >
            <XIcon aria-hidden="true" />
          </Button>
        )}
      </div>

      <PopoverContent
        align="start"
        anchor={multiple ? containerRef : undefined}
        aria-label={ariaLabel ?? "Tree options"}
        className="w-[min(22rem,var(--anchor-width,22rem))] min-w-64 gap-2 overflow-hidden p-2"
      >
        {searchable && (
          <Input
            aria-label={searchPlaceholder}
            placeholder={searchPlaceholder}
            value={searchQuery}
            onValueChange={setSearchQuery}
            clearable
            onClear={() => setSearchQuery("")}
          />
        )}

        <ScrollArea className="w-full [&>[data-slot=scroll-area-viewport]]:max-h-64">
          <Tree
            data={data}
            searchQuery={searchQuery}
            defaultExpandAll={defaultExpandAll}
            emptyText={emptyText}
            checkable={multiple}
            checkStrictly={checkStrictly}
            selectionMode={multiple ? "none" : "single"}
            selectedKeys={multiple ? undefined : selectedList}
            onSelectedKeysChange={
              multiple
                ? undefined
                : (keys) => {
                    emitChange(keys);
                    setOpen(false);
                  }
            }
            checkedKeys={multiple ? selectedList : undefined}
            onCheckedKeysChange={
              multiple
                ? (keys) => {
                    emitChange(keys);
                  }
                : undefined
            }
            aria-label={ariaLabel ?? "Tree options"}
          />
        </ScrollArea>

        {multiple && (
          <div className="flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
            <span>{selectedList.length} selected</span>
            <div className="flex items-center gap-1">
              {selectedList.length > 0 && (
                <Button type="button" size="xs" variant="ghost" onClick={() => emitChange([])}>
                  Clear
                </Button>
              )}
              <Button type="button" size="xs" variant="secondary" onClick={() => setOpen(false)}>
                Done
              </Button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
