import type * as React from "react";
import type { ButtonProps } from "@/components/ui/button";
import type { AnimatedIconProps, UseAnimatedIconOptions } from "@/hooks/use-animated-icon";

export type RowActionMeasureTarget =
  | "self"
  | HTMLElement
  | React.RefObject<HTMLElement | null>
  | (() => HTMLElement | null);

export type RowActionAlign = "left" | "center" | "right";

export type RowActionOverflowStrategy = "width" | "count";

interface DataAttributes {
  [key: `data-${string}`]: string | number | boolean | undefined;
}

export type RowActionButtonProps = Omit<ButtonProps, "onClick" | "children"> & DataAttributes;

export type RowActionMoreButtonProps = Omit<ButtonProps, "onClick" | "children"> &
  DataAttributes & {
    /** Custom static content or animated icon renderer overriding the default `<EllipsisIcon>`. */
    children?: RowActionIcon;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
  };

export type RowActionIcon = React.ReactNode | ((iconProps: AnimatedIconProps) => React.ReactNode);

export type RowActionIconAnimation = boolean | UseAnimatedIconOptions;

export interface RowActionItem<TContext = unknown> {
  /** Unique identifier for this action item. */
  key: string;
  /** Visible action label or custom node. */
  label: React.ReactNode;
  /** Static icon node or render function receiving `useAnimatedIcon` props (`iconProps`). */
  icon?: RowActionIcon;
  /** Configures `@animateicons/react` playback (`initial`, `hover`, `click`, `enabled`, `animating`) or `false` to disable. */
  iconAnimation?: RowActionIconAnimation;
  /** Placement of `icon` relative to `label` inside inline buttons (defaults to `"start"`). */
  iconPlacement?: "start" | "end";
  /** Click callback receiving the row context and DOM click event. */
  onClick?: (context?: TContext, event?: React.MouseEvent<HTMLElement>) => void;
  /** Controls visibility of this action (defaults to `true`). */
  show?: boolean;
  /** Priority weight (higher weights stay visible first when folding). */
  weight?: number;
  /** Disables the action button and overflow menu item. */
  disabled?: boolean;
  /** Shows loading state on the action button and disables interaction in both inline and overflow modes. */
  loading?: boolean;
  /** Renders destructive styling (`text-destructive`). */
  danger?: boolean;
  /** Stops click event propagation to parent table rows (defaults to `true`). */
  stopPropagation?: boolean;
  /** Props forwarded to the inline `Button` (`variant`, `size`, `radius`, `loadingText`, `loadingIcon`, `className`, `title`, `data-*`, etc.). */
  buttonProps?: RowActionButtonProps;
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
  /** Default props forwarded to every inline `Button` (overridden by item-level `buttonProps`). */
  buttonProps?: RowActionButtonProps;
  /** Props forwarded to the overflow trigger `Button` (defaults to `variant="plain"`, `size="icon-xs"`, `aria-label="More actions"`, and animated `<EllipsisIcon>`; customize icon via `children` or element via `render`). */
  moreButtonProps?: RowActionMoreButtonProps;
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
  buttonProps?: RowActionButtonProps;
  moreButtonProps?: RowActionMoreButtonProps;
}

export interface UseRowActionBarReturn<TContext = unknown> {
  rootRef: React.RefObject<HTMLDivElement | null>;
  measureRef: React.RefObject<HTMLDivElement | null>;
  sortedItems: Array<RowActionItem<TContext>>;
  visibleItems: Array<RowActionItem<TContext>>;
  overflowItems: Array<RowActionItem<TContext>>;
  showOverflow: boolean;
}
