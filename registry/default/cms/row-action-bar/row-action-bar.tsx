"use client";

import * as React from "react";
import { EllipsisIcon } from "@animateicons/react/lucide";
import { MoreHorizontalIcon } from "lucide-react";
import { Button, buttonVariants, type ButtonProps } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import {
  useAnimatedIcon,
  type AnimatedIconProps,
  type UseAnimatedIconOptions,
} from "@/hooks/use-animated-icon";
import { cn, isBoolean, isFunction, isString } from "@/lib/utils";
import type {
  RowActionAlign,
  RowActionBarProps,
  RowActionButtonProps,
  RowActionIcon,
  RowActionIconAnimation,
  RowActionItem,
} from "./types";
import { useRowActionBar } from "./use-row-action-bar";

const ALIGN_CLASS: Record<RowActionAlign, string> = {
  left: "justify-start",
  center: "justify-center",
  right: "justify-end",
};

const INERT_ANIMATED_ICON_PROPS: AnimatedIconProps = {
  ref: { current: null },
  "data-slot": "animated-icon",
  "data-animated-hover": "false",
  "aria-hidden": true,
  isAnimated: false,
};

function isIconOnlySize(size: ButtonProps["size"]): boolean {
  return size === "icon" || size === "icon-xs" || size === "icon-sm" || size === "icon-lg";
}

function resolveAnimatedIconOptions(
  config: RowActionIconAnimation | undefined,
  fallback: UseAnimatedIconOptions,
  disabled: boolean,
): UseAnimatedIconOptions {
  if (config === false) {
    return { initial: false, hover: false, click: false, enabled: false };
  }

  if (config === undefined || isBoolean(config)) {
    return {
      ...fallback,
      enabled: (fallback.enabled ?? true) && !disabled,
    };
  }

  return {
    ...fallback,
    ...config,
    enabled: (config.enabled ?? fallback.enabled ?? true) && !disabled,
  };
}

function resolveActionIconNode(
  icon: RowActionIcon | undefined,
  iconProps: AnimatedIconProps,
): React.ReactNode {
  if (isFunction(icon)) {
    return icon(iconProps);
  }

  return icon;
}

function resolveActionButtonConfig<TContext>(
  item: RowActionItem<TContext>,
  barButtonProps?: RowActionButtonProps,
) {
  const merged: RowActionButtonProps = {
    ...barButtonProps,
    ...item.buttonProps,
  };

  const variant = merged.variant ?? "ghost";
  const size = merged.size ?? "xs";
  const radius = merged.radius ?? "default";
  const loading = item.loading ?? merged.loading ?? false;
  const loadingIcon = merged.loadingIcon;
  const loadingText = merged.loadingText;
  const loadingPlacement = merged.loadingPlacement ?? "start";
  const disabled = item.disabled ?? merged.disabled ?? false;
  const iconPlacement = item.iconPlacement ?? "start";

  const dangerClass =
    item.danger && (variant === "ghost" || variant === "plain" || variant === "link")
      ? "text-destructive hover:bg-destructive/10 hover:text-destructive"
      : undefined;

  const className = cn(
    "font-medium",
    dangerClass,
    barButtonProps?.className,
    item.buttonProps?.className,
  );

  const {
    variant: _variant,
    size: _size,
    radius: _radius,
    loading: _loading,
    loadingIcon: _loadingIcon,
    loadingText: _loadingText,
    loadingPlacement: _loadingPlacement,
    disabled: _disabled,
    className: _className,
    ...restProps
  } = merged;

  return {
    variant,
    size,
    radius,
    loading,
    loadingIcon,
    loadingText,
    loadingPlacement,
    disabled,
    iconPlacement,
    className,
    restProps,
  };
}

function RowActionButton<TContext>({
  item,
  barButtonProps,
  onActionClick,
}: {
  item: RowActionItem<TContext>;
  barButtonProps?: RowActionButtonProps;
  onActionClick: (event: React.MouseEvent<HTMLElement>, item: RowActionItem<TContext>) => void;
}): React.JSX.Element {
  const cfg = resolveActionButtonConfig(item, barButtonProps);
  const hasAnimatedIcon = isFunction(item.icon);

  const animOptions = resolveAnimatedIconOptions(
    item.iconAnimation,
    { initial: false, hover: true },
    Boolean(cfg.disabled || cfg.loading),
  );

  const iconAnim = useAnimatedIcon({
    ...animOptions,
    enabled: hasAnimatedIcon && animOptions.enabled !== false,
  });

  const iconNode = resolveActionIconNode(item.icon, iconAnim.iconProps);
  const iconOnly = isIconOnlySize(cfg.size);

  const iconSlot = iconNode ? (
    iconOnly ? (
      iconNode
    ) : (
      <span
        data-icon={cfg.iconPlacement === "end" ? "inline-end" : "inline-start"}
        className="inline-flex shrink-0 items-center"
      >
        {iconNode}
      </span>
    )
  ) : null;

  const {
    type = "button",
    "aria-label": ariaLabel,
    ref: triggerRef,
    onMouseEnter,
    onMouseLeave,
    ...restButtonProps
  } = cfg.restProps;

  const resolvedAriaLabel =
    ariaLabel ?? (iconOnly && isString(item.label) ? item.label : undefined);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => onActionClick(event, item);

  const interactionProps = hasAnimatedIcon
    ? iconAnim.getTriggerProps({
        ref: triggerRef,
        onMouseEnter,
        onMouseLeave,
        onClick: handleClick,
      })
    : {
        ref: triggerRef,
        onMouseEnter,
        onMouseLeave,
        onClick: handleClick,
      };

  return (
    <Button
      type={type}
      variant={cfg.variant}
      size={cfg.size}
      radius={cfg.radius}
      loading={cfg.loading}
      loadingIcon={cfg.loadingIcon}
      loadingText={cfg.loadingText}
      loadingPlacement={cfg.loadingPlacement}
      disabled={cfg.disabled}
      aria-label={resolvedAriaLabel}
      className={cfg.className}
      {...restButtonProps}
      {...interactionProps}
    >
      {cfg.iconPlacement === "start" && iconSlot}
      {!iconOnly && <span>{item.label}</span>}
      {cfg.iconPlacement === "end" && iconSlot}
    </Button>
  );
}

function RowActionOverflowItem<TContext>({
  item,
  context,
  renderOverflowItem,
}: {
  item: RowActionItem<TContext>;
  context?: TContext;
  renderOverflowItem?: (item: RowActionItem<TContext>, context?: TContext) => React.ReactNode;
}): React.JSX.Element {
  const hasAnimatedIcon = isFunction(item.icon);
  const isLoading = Boolean(item.loading ?? item.buttonProps?.loading);
  const isDisabled = Boolean(item.disabled ?? item.buttonProps?.disabled ?? isLoading);

  const animOptions = resolveAnimatedIconOptions(
    item.iconAnimation,
    { initial: false, hover: true },
    isDisabled,
  );

  const iconAnim = useAnimatedIcon({
    ...animOptions,
    enabled: hasAnimatedIcon && animOptions.enabled !== false,
  });

  const iconNode = isLoading
    ? (item.buttonProps?.loadingIcon ?? (
        <Spinner className="size-3.5 shrink-0" aria-hidden="true" role={undefined} />
      ))
    : resolveActionIconNode(item.icon, iconAnim.iconProps);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (item.stopPropagation !== false) {
      event.stopPropagation();
    }

    item.onClick?.(context, event);
  };

  const triggerProps = hasAnimatedIcon
    ? iconAnim.getTriggerProps({ onClick: handleClick })
    : { onClick: handleClick };

  return (
    <DropdownMenuItem
      variant={item.danger ? "destructive" : "default"}
      disabled={isDisabled}
      {...triggerProps}
    >
      {iconNode}
      {renderOverflowItem ? (
        renderOverflowItem(item, context)
      ) : (
        <span>{isLoading ? (item.buttonProps?.loadingText ?? item.label) : item.label}</span>
      )}
    </DropdownMenuItem>
  );
}

/**
 * Responsive row action bar for CMS tables and list items.
 * Supports width-based or count-based overflow folding into a dropdown menu,
 * priority weights, pinned/forced-overflow keys, full `Button` passthrough via `buttonProps` / `moreButtonProps`,
 * and item-level `@animateicons/react` icon animations via `icon` / `iconAnimation`.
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
  buttonProps,
  moreButtonProps,
  renderItem,
  renderOverflowItem,
  className,
}: RowActionBarProps<TContext>): React.JSX.Element {
  const {
    children: moreChildren,
    type: moreType = "button",
    variant: moreVariant = "plain",
    size: moreSize = "icon-xs",
    radius: moreRadius = "default",
    "aria-label": moreAriaLabel,
    ref: moreRef,
    onClick: moreOnClick,
    onMouseEnter: moreOnMouseEnter,
    onMouseLeave: moreOnMouseLeave,
    className: moreClassName,
    ...restMoreButtonProps
  } = moreButtonProps ?? {};

  const moreIconAnim = useAnimatedIcon({
    initial: true,
    hover: true,
    enabled:
      !(restMoreButtonProps.disabled || restMoreButtonProps.loading) &&
      (moreChildren === undefined || isFunction(moreChildren)),
  });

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
      buttonProps,
      moreButtonProps,
    });

  const handleActionClick = (
    event: React.MouseEvent<HTMLElement>,
    item: RowActionItem<TContext>,
  ) => {
    if (item.stopPropagation !== false) {
      event.stopPropagation();
    }

    item.onClick?.(context, event);
  };

  const renderDefaultAction = (item: RowActionItem<TContext>) => {
    if (renderItem) {
      return renderItem(item, context);
    }

    return (
      <RowActionButton item={item} barButtonProps={buttonProps} onActionClick={handleActionClick} />
    );
  };

  const resolvedMoreChildren =
    moreChildren !== undefined ? (
      resolveActionIconNode(moreChildren, moreIconAnim.iconProps)
    ) : (
      <EllipsisIcon {...moreIconAnim.iconProps} size={14} className="size-3.5" />
    );

  const resolvedMeasureMoreChildren =
    moreChildren !== undefined ? (
      resolveActionIconNode(moreChildren, INERT_ANIMATED_ICON_PROPS)
    ) : (
      <MoreHorizontalIcon className="size-3.5" />
    );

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
                  type={moreType}
                  variant={moreVariant}
                  size={moreSize}
                  radius={moreRadius}
                  aria-label={moreAriaLabel ?? "More actions"}
                  className={moreClassName}
                  {...restMoreButtonProps}
                  {...moreIconAnim.getTriggerProps({
                    ref: moreRef,
                    onMouseEnter: moreOnMouseEnter,
                    onMouseLeave: moreOnMouseLeave,
                    onClick: (event) => {
                      event.stopPropagation();
                      moreOnClick?.(event);
                    },
                  })}
                />
              }
            >
              {resolvedMoreChildren}
            </DropdownMenuTrigger>
            <DropdownMenuContent align={align === "right" ? "end" : "start"} className="min-w-36">
              <DropdownMenuGroup>
                {overflowItems.map((item) => (
                  <RowActionOverflowItem
                    key={item.key}
                    item={item}
                    context={context}
                    renderOverflowItem={renderOverflowItem}
                  />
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
          {sortedItems.map((item) => {
            const cfg = resolveActionButtonConfig(item, buttonProps);
            const iconOnly = isIconOnlySize(cfg.size);
            const iconNode = resolveActionIconNode(item.icon, INERT_ANIMATED_ICON_PROPS);
            const spinnerNode = cfg.loadingIcon ?? <Spinner aria-hidden="true" role={undefined} />;

            return (
              <span
                key={item.key}
                data-action-key={item.key}
                data-loading={cfg.loading ? "true" : undefined}
                data-loading-placement={cfg.loading ? cfg.loadingPlacement : undefined}
                className={cn(
                  buttonVariants({
                    variant: cfg.variant,
                    size: cfg.size,
                    radius: cfg.radius,
                  }),
                  cfg.className,
                )}
              >
                {cfg.loading ? (
                  iconOnly ? (
                    spinnerNode
                  ) : (
                    <>
                      {cfg.loadingPlacement === "start" ? spinnerNode : null}
                      <span>{cfg.loadingText ?? item.label}</span>
                      {cfg.loadingPlacement === "end" ? spinnerNode : null}
                    </>
                  )
                ) : (
                  <>
                    {cfg.iconPlacement === "start" && iconNode}
                    {!iconOnly && <span>{item.label}</span>}
                    {cfg.iconPlacement === "end" && iconNode}
                  </>
                )}
              </span>
            );
          })}
          <span
            data-action-trigger=""
            className={cn(
              buttonVariants({ variant: moreVariant, size: moreSize, radius: moreRadius }),
              moreClassName,
            )}
          >
            {resolvedMeasureMoreChildren}
          </span>
        </div>
      )}
    </div>
  );
}
