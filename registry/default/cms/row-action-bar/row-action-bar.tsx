"use client";

import * as React from "react";
import { EllipsisIcon } from "@animateicons/react/lucide";
import { MoreHorizontalIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAnimatedIcon } from "@/hooks/use-animated-icon";
import { cn } from "@/lib/utils";
import type { RowActionAlign, RowActionBarProps, RowActionItem } from "./types";
import { useRowActionBar } from "./use-row-action-bar";

const ALIGN_CLASS: Record<RowActionAlign, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

/**
 * Responsive row action bar for CMS tables and list items.
 * Supports width-based or count-based overflow folding into a dropdown menu,
 * priority weights, pinned/forced-overflow keys, and accessible keyboard navigation.
 */
export function RowActionBar<TContext = unknown>({
  items,
  context,
  overflowStrategy = "width",
  showCount,
  minVisible,
  pinnedKeys,
  overflowKeys,
  measureTarget,
  minContainerWidth,
  align = "left",
  moreIcon,
  moreLabel = "More actions",
  renderItem,
  renderOverflowItem,
  className,
}: RowActionBarProps<TContext>): React.JSX.Element {
  const moreIconAnim = useAnimatedIcon({ initial: true, hover: true });

  const { rootRef, measureRef, sortedItems, visibleItems, overflowItems, showOverflow } =
    useRowActionBar({
      items,
      overflowStrategy,
      showCount,
      minVisible,
      pinnedKeys,
      overflowKeys,
      measureTarget,
      minContainerWidth,
      moreIcon,
    });

  const handleActionClick = (
    event: React.MouseEvent<HTMLElement>,
    item: RowActionItem<TContext>,
  ) => {
    if (item.stopPropagation !== false) {
      event.stopPropagation();
    }

    item.onClick?.(context);
  };

  const renderDefaultAction = (item: RowActionItem<TContext>) => {
    if (renderItem) {
      return renderItem(item, context);
    }

    return (
      <Button
        type="button"
        variant="ghost"
        size="xs"
        disabled={item.disabled}
        onClick={(event) => handleActionClick(event, item)}
        className={cn(
          "font-medium",
          item.danger && "text-destructive hover:bg-destructive/10 hover:text-destructive",
        )}
      >
        {item.icon}
        <span>{item.label}</span>
      </Button>
    );
  };

  return (
    <div
      ref={rootRef}
      data-slot="row-action-bar"
      className={cn("relative flex w-full min-w-0 items-center", ALIGN_CLASS[align], className)}
    >
      <div className="inline-flex items-center gap-1">
        {visibleItems.map((item) => (
          <React.Fragment key={item.key}>{renderDefaultAction(item)}</React.Fragment>
        ))}

        {showOverflow && overflowItems.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={moreLabel}
                  {...moreIconAnim.getTriggerProps({
                    onClick: (event) => event.stopPropagation(),
                  })}
                />
              }
            >
              {moreIcon ?? (
                <EllipsisIcon {...moreIconAnim.iconProps} size={14} className="size-3.5" />
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align={align === "right" ? "end" : "start"} className="min-w-36">
              <DropdownMenuGroup>
                {overflowItems.map((item) => (
                  <DropdownMenuItem
                    key={item.key}
                    variant={item.danger ? "destructive" : "default"}
                    disabled={item.disabled}
                    onClick={(event) => {
                      if (item.stopPropagation !== false) {
                        event.stopPropagation();
                      }

                      item.onClick?.(context);
                    }}
                  >
                    {item.icon}
                    {renderOverflowItem ? (
                      renderOverflowItem(item, context)
                    ) : (
                      <span>{item.label}</span>
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {overflowStrategy === "width" && (
        <div
          ref={measureRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute top-0 left-0 flex h-0 items-center gap-1 overflow-hidden whitespace-nowrap"
        >
          {sortedItems.map((item) => (
            <span
              key={item.key}
              data-action-key={item.key}
              className={cn(buttonVariants({ variant: "ghost", size: "xs" }), "font-medium")}
            >
              {item.icon}
              <span>{item.label}</span>
            </span>
          ))}
          <span
            data-action-trigger=""
            className={buttonVariants({ variant: "ghost", size: "icon-xs" })}
          >
            {moreIcon ?? <MoreHorizontalIcon className="size-3.5" />}
          </span>
        </div>
      )}
    </div>
  );
}
