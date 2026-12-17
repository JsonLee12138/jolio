"use client";

import * as React from "react";
import { CircleQuestionMarkIcon, RotateCcwIcon, SearchIcon } from "@animateicons/react/lucide";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAnimatedIcon } from "@/hooks/use-animated-icon";
import { cn, isNumber, isString } from "@/lib/utils";
import { SchemaFieldControl } from "./controls";
import type {
  SearchFormActionsProps,
  SearchFormActionsRenderContext,
  SearchFormBreakPoint,
  SearchFormFieldValue,
  SearchFormItemProps,
  SearchFormLabelLayout,
  SearchFormProps,
  SearchFormValues,
} from "./types";
import {
  DEFAULT_COLUMNS,
  buildInitialValues,
  cleanSearchValues,
  computeCollapseLayout,
  getBreakPointFromWidth,
  isFieldValueActive,
  resolveColumnsForBreakPoint,
  resolveItemSpanAndOffset,
  type ItemLayoutSpec,
} from "./utils";

export type * from "./types";

interface SearchFormContextValue {
  breakPoint: SearchFormBreakPoint;
  cols: number;
  collapsed: boolean;
  cutoffIndex: number;
  showCollapse: boolean;
  hiddenActiveCount: number;
  toggleCollapsed: () => void;
  labelLayout: SearchFormLabelLayout;
  labelWidth?: number | string;
  loading: boolean;
  disabled: boolean;
  showReset: boolean;
  actionsSpan: number;
  allowActionsWrap: boolean;
  searchLabel: React.ReactNode;
  resetLabel: React.ReactNode;
  expandLabel: React.ReactNode;
  collapseLabel: React.ReactNode;
  onResetForm: () => void;
  renderActions?: (context: SearchFormActionsRenderContext) => React.ReactNode;
}

const SearchFormContext = React.createContext<SearchFormContextValue | null>(null);
const SearchFormItemIndexContext = React.createContext<number>(-1);

function useSearchFormContext(): SearchFormContextValue {
  const ctx = React.useContext(SearchFormContext);

  if (!ctx) {
    throw new Error("SearchFormItem and SearchFormActions must be rendered inside SearchForm.");
  }

  return ctx;
}

/**
 * Grid-aware form item wrapper for `SearchForm`, supporting top or inline labels,
 * optional label tooltips, responsive column spans, and automatic collapse visibility.
 */
const SearchFormItem = React.memo(function SearchFormItem({
  label,
  htmlFor,
  labelId,
  tooltip,
  active: _active,
  span,
  offset,
  xs,
  sm,
  md,
  lg,
  xl,
  className,
  children,
}: SearchFormItemProps): React.JSX.Element {
  void _active;
  const ctx = useSearchFormContext();
  const itemIndex = React.useContext(SearchFormItemIndexContext);
  const helpIcon = useAnimatedIcon({ initial: true, hover: true });

  const isHiddenByCollapse =
    ctx.collapsed && ctx.cutoffIndex !== -1 && itemIndex !== -1 && itemIndex >= ctx.cutoffIndex;

  const { span: resolvedSpan, offset: resolvedOffset } = resolveItemSpanAndOffset(
    { span, offset, xs, sm, md, lg, xl },
    ctx.breakPoint,
    ctx.cols,
  );

  const gridStyle: React.CSSProperties = {
    gridColumn: `span ${resolvedSpan + resolvedOffset} / span ${resolvedSpan + resolvedOffset}`,
    ...(resolvedOffset > 0
      ? {
          marginLeft: `calc(((100% + 1rem) / ${resolvedSpan + resolvedOffset}) * ${resolvedOffset})`,
        }
      : undefined),
  };

  const labelWidthStyle: React.CSSProperties | undefined =
    ctx.labelLayout === "inline" && ctx.labelWidth !== undefined
      ? {
          width: isNumber(ctx.labelWidth) ? `${ctx.labelWidth}px` : ctx.labelWidth,
        }
      : undefined;

  const hasLabel = label !== undefined && label !== null && label !== "";

  return (
    <div
      data-slot="search-form-item"
      data-collapsed-hidden={isHiddenByCollapse ? "true" : undefined}
      hidden={isHiddenByCollapse}
      style={gridStyle}
      className={cn(
        "min-w-0",
        isHiddenByCollapse && "hidden",
        ctx.labelLayout === "inline"
          ? "flex flex-row items-center gap-2.5"
          : "flex flex-col gap-1.5",
        className,
      )}
    >
      {hasLabel && (
        <div
          style={labelWidthStyle}
          className={cn(
            "flex items-center gap-1",
            ctx.labelLayout === "inline" ? "shrink-0 justify-end" : "min-h-5",
          )}
        >
          <Label
            id={labelId}
            htmlFor={htmlFor}
            className="text-sm leading-none font-medium text-foreground"
          >
            {label}
          </Label>
          {tooltip && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label={isString(label) ? `Info for ${label}` : "Field info"}
                    className="inline-flex size-4 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    {...helpIcon.triggerProps}
                  />
                }
              >
                <CircleQuestionMarkIcon {...helpIcon.iconProps} size={14} className="size-3.5" />
              </TooltipTrigger>
              <TooltipContent>{tooltip}</TooltipContent>
            </Tooltip>
          )}
        </div>
      )}
      <div data-slot="search-form-control" className="min-w-0 flex-1">
        {children}
      </div>
    </div>
  );
});

/**
 * Right-aligned suffix action cell for `SearchForm` (Search, Reset, Expand/Collapse).
 */
function SearchFormActions({
  span,
  className,
  children,
  ...props
}: SearchFormActionsProps): React.JSX.Element {
  const ctx = useSearchFormContext();

  const searchIcon = useAnimatedIcon({
    initial: true,
    hover: true,
    enabled: !(ctx.disabled || ctx.loading),
  });

  const resetIcon = useAnimatedIcon({
    initial: true,
    hover: false,
    click: true,
    enabled: !(ctx.disabled || ctx.loading),
  });

  const resolvedSpan = Math.max(1, Math.min(ctx.cols, Math.floor(span ?? ctx.actionsSpan)));
  const gridColumnStart = Math.max(1, ctx.cols - resolvedSpan + 1);

  const actionContext: SearchFormActionsRenderContext = {
    collapsed: ctx.collapsed,
    toggleCollapsed: ctx.toggleCollapsed,
    showCollapse: ctx.showCollapse,
    hiddenActiveCount: ctx.hiddenActiveCount,
    loading: ctx.loading,
    reset: ctx.onResetForm,
  };

  return (
    <div
      data-slot="search-form-actions"
      style={{
        gridColumnStart,
        gridColumnEnd: `span ${resolvedSpan}`,
      }}
      className={cn(
        "flex items-center justify-end gap-2 justify-self-end",
        ctx.allowActionsWrap ? "flex-wrap" : "flex-nowrap",
        ctx.labelLayout === "top" ? "self-end" : "min-h-8 self-center",
        className,
      )}
      {...props}
    >
      {children ?? ctx.renderActions?.(actionContext) ?? (
        <>
          <Button
            type="submit"
            disabled={ctx.disabled}
            loading={ctx.loading}
            className="shrink-0"
            {...searchIcon.triggerProps}
          >
            <SearchIcon {...searchIcon.iconProps} data-icon="inline-start" size={16} />
            <span>{ctx.searchLabel}</span>
          </Button>
          {ctx.showReset && (
            <Button
              type="button"
              variant="outline"
              disabled={ctx.disabled || ctx.loading}
              className="shrink-0"
              {...resetIcon.getTriggerProps({ onClick: ctx.onResetForm })}
            >
              <RotateCcwIcon {...resetIcon.iconProps} data-icon="inline-start" size={16} />
              <span>{ctx.resetLabel}</span>
            </Button>
          )}
          {ctx.showCollapse && (
            <Button
              type="button"
              variant="plain"
              aria-expanded={!ctx.collapsed}
              disabled={ctx.disabled}
              onClick={ctx.toggleCollapsed}
              className="shrink-0 px-2 text-primary hover:text-primary"
            >
              <span>{ctx.collapsed ? ctx.expandLabel : ctx.collapseLabel}</span>
              {ctx.collapsed && ctx.hiddenActiveCount > 0 && (
                <Badge variant="secondary" className="h-4 px-1.5 text-[11px] leading-none">
                  +{ctx.hiddenActiveCount}
                </Badge>
              )}
              {ctx.collapsed ? (
                <ChevronDownIcon data-icon="inline-end" aria-hidden="true" />
              ) : (
                <ChevronUpIcon data-icon="inline-end" aria-hidden="true" />
              )}
            </Button>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Schema-driven and composable CMS search bar form.
 * Supports responsive container-aware grid layout, row collapsing with hidden active filter badges,
 * controlled/uncontrolled values, reset to defaults, and all Jolio form primitives.
 */
function SearchForm<TValues extends SearchFormValues = SearchFormValues>({
  fields = [],
  children,
  values: valuesProp,
  defaultValues,
  onValuesChange,
  onSearch,
  onReset,
  columns = DEFAULT_COLUMNS,
  collapsed: collapsedProp,
  defaultCollapsed = true,
  onCollapsedChange,
  collapsedRows = 1,
  collapsible = true,
  labelLayout = "top",
  labelWidth,
  loading = false,
  disabled = false,
  omitEmpty = true,
  trim = true,
  searchLabel = "Search",
  resetLabel = "Reset",
  expandLabel = "Expand",
  collapseLabel = "Collapse",
  showReset = true,
  actionsSpan = 1,
  renderActions,
  className,
  ...formProps
}: SearchFormProps<TValues>): React.JSX.Element {
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const instanceId = React.useId();

  const [layoutMeasure, setLayoutMeasure] = React.useState<{
    breakPoint: SearchFormBreakPoint;
    containerWidth: number;
  }>({ breakPoint: "xl", containerWidth: 0 });

  React.useLayoutEffect(() => {
    const el = formRef.current;

    if (!el) return;

    let rafId = 0;

    const commitWidth = (width: number) => {
      if (width <= 0) return;
      const nextBp = getBreakPointFromWidth(width);
      const roundedWidth = Math.round(width);
      setLayoutMeasure((prev) => {
        if (
          prev.breakPoint === nextBp &&
          prev.containerWidth > 0 &&
          Math.abs(prev.containerWidth - roundedWidth) < 16
        ) {
          return prev;
        }

        return { breakPoint: nextBp, containerWidth: roundedWidth };
      });
    };

    commitWidth(el.clientWidth);

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(() => {
        rafId = 0;
        commitWidth(el.clientWidth);
      });
    });

    observer.observe(el);

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }

      observer.disconnect();
    };
  }, []);

  const { breakPoint, containerWidth } = layoutMeasure;

  const orderedFields = React.useMemo(() => {
    return fields
      .map((field, originalIndex) => ({ field, originalIndex }))
      .filter(({ field }) => !field.hidden)
      .sort((a, b) => {
        const orderA = a.field.order ?? Number.MAX_SAFE_INTEGER;
        const orderB = b.field.order ?? Number.MAX_SAFE_INTEGER;

        if (orderA !== orderB) return orderA - orderB;

        return a.originalIndex - b.originalIndex;
      })
      .map(({ field }) => field);
  }, [fields]);

  const initialValues = React.useMemo(
    () => buildInitialValues(orderedFields, defaultValues),
    [orderedFields, defaultValues],
  );

  const isControlled = valuesProp !== undefined;

  const [uncontrolledValues, setUncontrolledValues] = React.useState<Partial<TValues>>(
    () => initialValues,
  );

  const currentValues = isControlled ? valuesProp : uncontrolledValues;
  const latestValuesRef = React.useRef<Partial<TValues>>(currentValues);
  React.useLayoutEffect(() => {
    latestValuesRef.current = currentValues;
  }, [currentValues]);

  const isCollapsedControlled = collapsedProp !== undefined;
  const [uncontrolledCollapsed, setUncontrolledCollapsed] = React.useState(defaultCollapsed);
  const collapsed = isCollapsedControlled ? collapsedProp : uncontrolledCollapsed;
  const [hasExpandedOnce, setHasExpandedOnce] = React.useState(!defaultCollapsed);

  if (!collapsed && !hasExpandedOnce) {
    setHasExpandedOnce(true);
  }

  const toggleCollapsed = React.useCallback(() => {
    const next = !collapsed;

    if (!next) {
      setHasExpandedOnce(true);
    }

    if (!isCollapsedControlled) {
      setUncontrolledCollapsed(next);
    }

    onCollapsedChange?.(next);
  }, [collapsed, isCollapsedControlled, onCollapsedChange]);

  const setFieldValue = React.useCallback(
    <K extends keyof TValues & string>(name: K, value: SearchFormFieldValue) => {
      // SAFETY: Dynamic field key update preserves existing `Partial<TValues>` entries.
      const next = { ...latestValuesRef.current, [name]: value } as Partial<TValues>;
      latestValuesRef.current = next;

      if (!isControlled) {
        setUncontrolledValues(next);
      }

      onValuesChange?.(next);
    },
    [isControlled, onValuesChange],
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (disabled || loading) return;
    const cleaned = cleanSearchValues(latestValuesRef.current, orderedFields, { omitEmpty, trim });
    onSearch?.(cleaned);
  };

  const handleReset = React.useCallback(() => {
    if (disabled || loading) return;
    latestValuesRef.current = initialValues;

    if (!isControlled) {
      setUncontrolledValues(initialValues);
    }

    onValuesChange?.(initialValues);
    const cleaned = cleanSearchValues(initialValues, orderedFields, { omitEmpty, trim });
    onReset?.(cleaned);
  }, [
    disabled,
    loading,
    isControlled,
    initialValues,
    onValuesChange,
    orderedFields,
    omitEmpty,
    trim,
    onReset,
  ]);

  const childArray = React.useMemo(() => React.Children.toArray(children), [children]);

  const { hasExplicitActionsChild, customActionsSpan, composableSpecs } = React.useMemo(() => {
    let explicitActions = false;
    let resolvedActionsSpan = actionsSpan;
    const specs: ItemLayoutSpec[] = [];

    for (const child of childArray) {
      if (!React.isValidElement(child)) continue;

      if (child.type === SearchFormActions) {
        explicitActions = true;
        // SAFETY: `child.type === SearchFormActions` guarantees `child.props` matches `SearchFormActionsProps`.
        const actionProps = child.props as SearchFormActionsProps;

        if (isNumber(actionProps.span)) {
          resolvedActionsSpan = actionProps.span;
        }

        continue;
      }

      if (child.type === SearchFormItem) {
        // SAFETY: `child.type === SearchFormItem` guarantees `child.props` matches `SearchFormItemProps`.
        const itemProps = child.props as SearchFormItemProps;
        specs.push({
          span: itemProps.span,
          offset: itemProps.offset,
          xs: itemProps.xs,
          sm: itemProps.sm,
          md: itemProps.md,
          lg: itemProps.lg,
          xl: itemProps.xl,
          active: Boolean(itemProps.active),
        });
      }
    }

    return {
      hasExplicitActionsChild: explicitActions,
      customActionsSpan: resolvedActionsSpan,
      composableSpecs: specs,
    };
  }, [childArray, actionsSpan]);

  const schemaSpecs = React.useMemo<ItemLayoutSpec[]>(
    () =>
      orderedFields.map((field) => ({
        span: field.span,
        offset: field.offset,
        xs: field.xs,
        sm: field.sm,
        md: field.md,
        lg: field.lg,
        xl: field.xl,
        active: isFieldValueActive(
          currentValues[field.name],
          initialValues[field.name],
          field.type,
        ),
      })),
    [orderedFields, currentValues, initialValues],
  );

  const cols = React.useMemo(
    () => resolveColumnsForBreakPoint(columns, breakPoint),
    [columns, breakPoint],
  );

  const { cutoffIndex, showCollapse, hiddenActiveCount, effectiveActionsSpan, allowActionsWrap } =
    React.useMemo(
      () =>
        computeCollapseLayout(
          [...schemaSpecs, ...composableSpecs],
          breakPoint,
          cols,
          containerWidth,
          collapsedRows,
          customActionsSpan,
          collapsible,
          showReset,
        ),
      [
        schemaSpecs,
        composableSpecs,
        breakPoint,
        cols,
        containerWidth,
        collapsedRows,
        customActionsSpan,
        collapsible,
        showReset,
      ],
    );

  const effectiveCollapsed = showCollapse ? collapsed : false;

  const contextValue = React.useMemo<SearchFormContextValue>(
    () => ({
      breakPoint,
      cols,
      collapsed: effectiveCollapsed,
      cutoffIndex,
      showCollapse,
      hiddenActiveCount,
      toggleCollapsed,
      labelLayout,
      labelWidth,
      loading,
      disabled,
      showReset,
      actionsSpan: effectiveActionsSpan,
      allowActionsWrap,
      searchLabel,
      resetLabel,
      expandLabel,
      collapseLabel,
      onResetForm: handleReset,
      renderActions,
    }),
    [
      breakPoint,
      cols,
      effectiveCollapsed,
      cutoffIndex,
      showCollapse,
      hiddenActiveCount,
      toggleCollapsed,
      labelLayout,
      labelWidth,
      loading,
      disabled,
      showReset,
      effectiveActionsSpan,
      allowActionsWrap,
      searchLabel,
      resetLabel,
      expandLabel,
      collapseLabel,
      handleReset,
      renderActions,
    ],
  );

  const indexedChildren = React.useMemo(() => {
    const entries: Array<{
      key: React.Key;
      assignedIndex: number | null;
      child: React.ReactNode;
    }> = [];

    let cursor = orderedFields.length;

    for (let rawIdx = 0; rawIdx < childArray.length; rawIdx += 1) {
      const child = childArray[rawIdx];

      if (React.isValidElement(child) && child.type === SearchFormItem) {
        entries.push({
          key: child.key ?? `composable-${rawIdx}`,
          assignedIndex: cursor,
          child,
        });
        cursor += 1;
      } else {
        entries.push({
          key: React.isValidElement(child) ? (child.key ?? `child-${rawIdx}`) : `child-${rawIdx}`,
          assignedIndex: null,
          child,
        });
      }
    }

    return entries;
  }, [childArray, orderedFields.length]);

  return (
    <TooltipProvider>
      <SearchFormContext.Provider value={contextValue}>
        <form
          ref={formRef}
          data-slot="search-form"
          data-breakpoint={breakPoint}
          onSubmit={handleSubmit}
          className={cn(
            "w-full rounded-xl border border-border bg-card p-4 text-card-foreground",
            className,
          )}
          {...formProps}
        >
          <div
            data-slot="search-form-grid"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            }}
            className="grid gap-4"
          >
            {orderedFields.map((field, index) => {
              const fieldId = `${instanceId}-${field.name}`;
              const labelId = `${fieldId}-label`;
              const htmlFor = field.type === "select" ? undefined : fieldId;

              const isCollapsedItem =
                effectiveCollapsed && cutoffIndex !== -1 && index >= cutoffIndex;

              const shouldMountControl = !isCollapsedItem || hasExpandedOnce;

              if (!shouldMountControl) {
                return null;
              }

              return (
                <SearchFormItemIndexContext.Provider key={field.name} value={index}>
                  <SearchFormItem
                    label={field.label}
                    htmlFor={htmlFor}
                    labelId={labelId}
                    tooltip={field.tooltip}
                    span={field.span}
                    offset={field.offset}
                    xs={field.xs}
                    sm={field.sm}
                    md={field.md}
                    lg={field.lg}
                    xl={field.xl}
                    className={field.className}
                  >
                    <SchemaFieldControl
                      field={field}
                      fieldId={fieldId}
                      labelId={labelId}
                      value={currentValues[field.name]}
                      values={field.type === "custom" ? currentValues : undefined}
                      formDisabled={disabled}
                      onFieldChange={setFieldValue}
                      setFieldValue={setFieldValue}
                    />
                  </SearchFormItem>
                </SearchFormItemIndexContext.Provider>
              );
            })}

            {indexedChildren.map(({ key, assignedIndex, child }) =>
              assignedIndex !== null ? (
                <SearchFormItemIndexContext.Provider key={key} value={assignedIndex}>
                  {child}
                </SearchFormItemIndexContext.Provider>
              ) : (
                <React.Fragment key={key}>{child}</React.Fragment>
              ),
            )}

            {!hasExplicitActionsChild &&
              (orderedFields.length > 0 || composableSpecs.length > 0) && <SearchFormActions />}
          </div>
        </form>
      </SearchFormContext.Provider>
    </TooltipProvider>
  );
}

export { SearchForm, SearchFormItem, SearchFormActions };
