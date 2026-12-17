"use client";

import * as React from "react";
import { isFunction, isString } from "@/lib/utils";
import type {
  RowActionItem,
  RowActionMeasureTarget,
  UseRowActionBarOptions,
  UseRowActionBarReturn,
} from "./types";

const DEFAULT_SHOW_COUNT = 3;
const DEFAULT_MIN_VISIBLE = 1;
const DEFAULT_MIN_CONTAINER_WIDTH = 160;
const DEFAULT_GAP_PX = 4;

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

type ActionItemInternal<TContext> = RowActionItem<TContext> & { __index: number };

function areWidthsEqual(next: Record<string, number>, prev: Record<string, number>): boolean {
  const nextKeys = Object.keys(next);
  const prevKeys = Object.keys(prev);

  if (nextKeys.length !== prevKeys.length) {
    return false;
  }

  for (const key of nextKeys) {
    if (next[key] !== prev[key]) {
      return false;
    }
  }

  return true;
}

function isElementRef(
  target: RowActionMeasureTarget | undefined,
): target is React.RefObject<HTMLElement | null> {
  return typeof target === "object" && target !== null && "current" in target;
}

function resolveMeasureTarget(
  measureTarget: RowActionMeasureTarget | undefined,
  root: HTMLDivElement | null,
): HTMLElement | null {
  if (!root) return null;

  if (isFunction(measureTarget)) {
    return measureTarget() ?? root;
  }

  if (isElementRef(measureTarget)) {
    return measureTarget.current ?? root;
  }

  if (measureTarget === "self" || !measureTarget) {
    return root;
  }

  return measureTarget;
}

function useMeasureTargetWidth(
  rootRef: React.RefObject<HTMLDivElement | null>,
  measureTarget: RowActionMeasureTarget | undefined,
): number | null {
  const [width, setWidth] = React.useState<number | null>(null);

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;

    if (!root) return;
    const target = resolveMeasureTarget(measureTarget, root);

    if (!target) return;

    let rafId = 0;

    const commitWidth = () => {
      const nextWidth = Math.ceil(target.getBoundingClientRect().width);
      setWidth((prev) => (prev === nextWidth ? prev : nextWidth));
    };

    commitWidth();

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(() => {
        rafId = 0;
        commitWidth();
      });
    });

    observer.observe(target);

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }

      observer.disconnect();
    };
  }, [measureTarget, rootRef]);

  return width;
}

/**
 * Headless measurement and folding hook for `RowActionBar`.
 * Supports weight-based sorting, `pinnedKeys`, `overflowKeys`, fixed `count` folding,
 * and `ResizeObserver`-backed `width` folding.
 */
export function useRowActionBar<TContext = unknown>(
  options: UseRowActionBarOptions<TContext>,
): UseRowActionBarReturn<TContext> {
  const {
    items,
    overflowStrategy = "width",
    showCount = DEFAULT_SHOW_COUNT,
    minVisible = DEFAULT_MIN_VISIBLE,
    pinnedKeys = [],
    overflowKeys = [],
    measureTarget = "self",
    minContainerWidth = DEFAULT_MIN_CONTAINER_WIDTH,
    buttonProps,
    moreButtonProps,
  } = options;

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const measureRef = React.useRef<HTMLDivElement | null>(null);

  const measuredWidth = useMeasureTargetWidth(
    rootRef,
    overflowStrategy === "width" ? measureTarget : undefined,
  );

  const effectiveWidth = measuredWidth !== null ? Math.max(measuredWidth, minContainerWidth) : null;

  const [itemWidths, setItemWidths] = React.useState<Record<string, number>>({});
  const [triggerWidth, setTriggerWidth] = React.useState<number>(0);

  const measureKey = React.useMemo(
    () =>
      [
        buttonProps?.variant ?? "",
        buttonProps?.size ?? "",
        buttonProps?.radius ?? "",
        isString(buttonProps?.className) ? buttonProps.className : "",
        moreButtonProps?.variant ?? "",
        moreButtonProps?.size ?? "",
        moreButtonProps?.radius ?? "",
        isString(moreButtonProps?.className) ? moreButtonProps.className : "",
        ...items.map((item) =>
          [
            item.key,
            isString(item.label) ? item.label : "",
            item.buttonProps?.variant ?? "",
            item.buttonProps?.size ?? "",
            item.buttonProps?.radius ?? "",
            (item.loading ?? item.buttonProps?.loading) ? "1" : "0",
            isString(item.buttonProps?.loadingText) ? item.buttonProps.loadingText : "",
            item.iconPlacement ?? "start",
            isString(item.buttonProps?.className) ? item.buttonProps.className : "",
          ].join(":"),
        ),
      ].join("|"),
    [buttonProps, items, moreButtonProps],
  );

  useIsomorphicLayoutEffect(() => {
    if (overflowStrategy !== "width") return;
    const measureEl = measureRef.current;

    if (!measureEl) return;

    const nextWidths: Record<string, number> = {};
    const nodes = measureEl.querySelectorAll<HTMLElement>("[data-action-key]");
    nodes.forEach((node) => {
      const key = node.dataset.actionKey;

      if (!key) return;
      nextWidths[key] = Math.ceil(node.getBoundingClientRect().width);
    });

    const triggerNode = measureEl.querySelector<HTMLElement>("[data-action-trigger]");
    const nextTriggerWidth = triggerNode ? Math.ceil(triggerNode.getBoundingClientRect().width) : 0;

    setItemWidths((prev) => (areWidthsEqual(nextWidths, prev) ? prev : nextWidths));
    setTriggerWidth((prev) => (prev === nextTriggerWidth ? prev : nextTriggerWidth));
  }, [measureKey, moreButtonProps?.children, overflowStrategy]);

  const sortedItems = React.useMemo<ActionItemInternal<TContext>[]>(() => {
    return items
      .map((item, index) => ({ ...item, __index: index }))
      .filter((item) => item.show !== false)
      .sort((a, b) => {
        const weightDiff = (b.weight ?? 0) - (a.weight ?? 0);

        if (weightDiff !== 0) return weightDiff;

        return a.__index - b.__index;
      });
  }, [items]);

  const pinnedKeySet = React.useMemo(() => new Set(pinnedKeys), [pinnedKeys]);
  const overflowKeySet = React.useMemo(() => new Set(overflowKeys), [overflowKeys]);

  const hasAllWidths = React.useMemo(
    () => sortedItems.every((item) => itemWidths[item.key] !== undefined),
    [itemWidths, sortedItems],
  );

  const canUseWidth =
    overflowStrategy === "width" && effectiveWidth !== null && hasAllWidths && triggerWidth > 0;

  const { visibleItems, overflowItems, showOverflow } = React.useMemo(() => {
    if (sortedItems.length === 0) {
      return { visibleItems: [], overflowItems: [], showOverflow: false };
    }

    const safeShowCount = Math.max(showCount, 0);
    const safeMinVisible = Math.max(minVisible, 0);

    const pinnedItems = sortedItems.filter((item) => pinnedKeySet.has(item.key));

    const normalItems = sortedItems.filter(
      (item) => !pinnedKeySet.has(item.key) && !overflowKeySet.has(item.key),
    );

    const hasForcedOverflow = sortedItems.some(
      (item) => !pinnedKeySet.has(item.key) && overflowKeySet.has(item.key),
    );

    if (!canUseWidth) {
      const visibleKeys = new Set<string>();

      for (const item of pinnedItems) {
        visibleKeys.add(item.key);
      }

      let normalIdx = 0;

      while (
        normalIdx < normalItems.length &&
        visibleKeys.size < pinnedItems.length + safeShowCount
      ) {
        const candidate = normalItems[normalIdx];

        if (candidate) {
          visibleKeys.add(candidate.key);
        }

        normalIdx += 1;
      }

      while (normalIdx < normalItems.length && visibleKeys.size < safeMinVisible) {
        const candidate = normalItems[normalIdx];

        if (candidate) {
          visibleKeys.add(candidate.key);
        }

        normalIdx += 1;
      }

      const visibleOrdered = sortedItems.filter((item) => visibleKeys.has(item.key));
      const overflowOrdered = sortedItems.filter((item) => !visibleKeys.has(item.key));

      return {
        visibleItems: visibleOrdered,
        overflowItems: overflowOrdered,
        showOverflow: overflowOrdered.length > 0,
      };
    }

    const getWidth = (item: ActionItemInternal<TContext>) => itemWidths[item.key] ?? 0;
    const totalCount = pinnedItems.length + normalItems.length;

    const totalWidthNoTrigger =
      pinnedItems.reduce((sum, item) => sum + getWidth(item), 0) +
      normalItems.reduce((sum, item) => sum + getWidth(item), 0) +
      (totalCount > 0 ? DEFAULT_GAP_PX * (totalCount - 1) : 0);

    if (!hasForcedOverflow && totalWidthNoTrigger <= effectiveWidth) {
      return {
        visibleItems: sortedItems,
        overflowItems: [],
        showOverflow: false,
      };
    }

    const visibleKeys = new Set<string>();
    let usedWidth = 0;
    let visibleCount = 0;

    const canAddItem = (item: ActionItemInternal<TContext>, force = false): boolean => {
      const itemWidth = getWidth(item);
      const nextUsedWidth = visibleCount === 0 ? itemWidth : usedWidth + DEFAULT_GAP_PX + itemWidth;
      const nextCount = visibleCount + 1;

      const totalWithTrigger = nextUsedWidth + triggerWidth + (nextCount > 0 ? DEFAULT_GAP_PX : 0);

      if (force || totalWithTrigger <= effectiveWidth) {
        visibleKeys.add(item.key);
        usedWidth = nextUsedWidth;
        visibleCount = nextCount;

        return true;
      }

      return false;
    };

    for (const item of pinnedItems) {
      canAddItem(item, true);
    }

    const overflowCandidates: Array<ActionItemInternal<TContext>> = [];

    for (const item of normalItems) {
      if (!canAddItem(item)) {
        overflowCandidates.push(item);
      }
    }

    if (visibleKeys.size < safeMinVisible) {
      for (const item of overflowCandidates) {
        if (visibleKeys.size >= safeMinVisible) break;
        canAddItem(item, true);
      }
    }

    const visibleOrdered = sortedItems.filter((item) => visibleKeys.has(item.key));
    const overflowOrdered = sortedItems.filter((item) => !visibleKeys.has(item.key));

    return {
      visibleItems: visibleOrdered,
      overflowItems: overflowOrdered,
      showOverflow: overflowOrdered.length > 0,
    };
  }, [
    canUseWidth,
    effectiveWidth,
    itemWidths,
    minVisible,
    overflowKeySet,
    pinnedKeySet,
    showCount,
    sortedItems,
    triggerWidth,
  ]);

  return {
    rootRef,
    measureRef,
    sortedItems,
    visibleItems,
    overflowItems,
    showOverflow,
  };
}
