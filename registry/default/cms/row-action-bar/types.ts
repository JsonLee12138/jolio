import type * as React from "react";

export type RowActionMeasureTarget =
  | "self"
  | HTMLElement
  | React.RefObject<HTMLElement | null>
  | (() => HTMLElement | null);

export type RowActionAlign = "left" | "center" | "right";

export type RowActionOverflowStrategy = "width" | "count";

export interface RowActionItem<TContext = unknown> {
  /** Unique identifier for this action item. */
  key: string;
  /** Visible action label or custom node. */
  label: React.ReactNode;
  /** Optional leading icon rendered inside inline button or dropdown menu item. */
  icon?: React.ReactNode;
  /** Click callback receiving the row context. */
  onClick?: (context?: TContext) => void;
  /** Controls visibility of this action (defaults to `true`). */
  show?: boolean;
  /** Priority weight (higher weights stay visible first when folding). */
  weight?: number;
  /** Disables the action button and overflow menu item. */
  disabled?: boolean;
  /** Renders destructive styling (`text-destructive`). */
  danger?: boolean;
  /** Stops click event propagation to parent table rows (defaults to `true`). */
  stopPropagation?: boolean;
}

export interface RowActionBarProps<TContext = unknown> {
  /** Action definitions to render inline or collapse into the overflow menu. */
  items: ReadonlyArray<RowActionItem<TContext>>;
  /** Optional context object passed to `onClick` and custom render callbacks. */
  context?: TContext;
  /** Strategy used to collapse actions (`"width"` via ResizeObserver or fixed `"count"`). */
  overflowStrategy?: RowActionOverflowStrategy;
  /** Maximum number of non-pinned items shown when `overflowStrategy="count"` (defaults to `3`). */
  showCount?: number;
  /** Minimum number of items kept visible before folding into the menu (defaults to `1`). */
  minVisible?: number;
  /** Action keys pinned inline regardless of available width or count. */
  pinnedKeys?: ReadonlyArray<string>;
  /** Action keys forced into the overflow dropdown menu (unless also in `pinnedKeys`). */
  overflowKeys?: ReadonlyArray<string>;
  /** Element measured for width-based folding (`"self"`, DOM element, ref, or getter). */
  measureTarget?: RowActionMeasureTarget;
  /** Minimum container width floor used in width-based folding (defaults to `160`). */
  minContainerWidth?: number;
  /** Horizontal alignment of the action bar inside table cells (`"left"`, `"center"`, `"right"`). */
  align?: RowActionAlign;
  /** Custom icon for the overflow dropdown trigger button. */
  moreIcon?: React.ReactNode;
  /** Accessible label for the overflow dropdown trigger button (defaults to `"More actions"`). */
  moreLabel?: string;
  /** Custom renderer for inline visible actions. */
  renderItem?: (item: RowActionItem<TContext>, context?: TContext) => React.ReactNode;
  /** Custom renderer for items inside the overflow dropdown menu. */
  renderOverflowItem?: (item: RowActionItem<TContext>, context?: TContext) => React.ReactNode;
  /** Additional class names applied to the outer container. */
  className?: string;
}

export interface UseRowActionBarOptions<TContext = unknown> {
  items: ReadonlyArray<RowActionItem<TContext>>;
  overflowStrategy?: RowActionOverflowStrategy;
  showCount?: number;
  minVisible?: number;
  pinnedKeys?: ReadonlyArray<string>;
  overflowKeys?: ReadonlyArray<string>;
  measureTarget?: RowActionMeasureTarget;
  minContainerWidth?: number;
  moreIcon?: React.ReactNode;
}

export interface UseRowActionBarReturn<TContext = unknown> {
  rootRef: React.RefObject<HTMLDivElement | null>;
  measureRef: React.RefObject<HTMLDivElement | null>;
  sortedItems: Array<RowActionItem<TContext>>;
  visibleItems: Array<RowActionItem<TContext>>;
  overflowItems: Array<RowActionItem<TContext>>;
  showOverflow: boolean;
}
