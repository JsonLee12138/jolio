"use client";

import * as React from "react";
import { AlignJustifyIcon, RefreshCwIcon, SearchIcon, XIcon } from "@animateicons/react/lucide";
import type { ColumnOrderState, ColumnPinningState, Table } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAnimatedIcon } from "@/hooks/use-animated-icon";
import { isFunction } from "@/lib/utils";
import { ProTableColumnSetting } from "./column-setting";
import type {
  ProTableDensity,
  ProTableLabels,
  ProTableSelectionContext,
  ProTableTool,
  ProTableToolIcons,
} from "./types";

const DEFAULT_TOOLS: ProTableTool[] = ["refresh", "density", "column", "searchToggle"];

export interface ProTableToolbarProps<TData> {
  table: Table<TData>;
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  toolbar?: React.ReactNode | ((table: Table<TData>) => React.ReactNode);
  tools?: ProTableTool[] | false;
  toolIcons?: ProTableToolIcons;
  providerToolIcons?: ProTableToolIcons;
  labels: ProTableLabels;
  loading: boolean;
  onRefresh?: () => void;
  hasSearch: boolean;
  searchVisible: boolean;
  onToggleSearch: () => void;
  density: ProTableDensity;
  onDensityChange: (density: ProTableDensity) => void;
  columnSettingReady: boolean;
  columnOrder: ColumnOrderState;
  columnPinning: ColumnPinningState;
  onOrderChange: (nextOrder: ColumnOrderState) => void;
  onPinningChange: (nextPinning: ColumnPinningState) => void;
  onResetColumnSettings: () => void;
  selectionContext: ProTableSelectionContext<TData>;
  selectionActions?: (context: ProTableSelectionContext<TData>) => React.ReactNode;
}

export function ProTableToolbar<TData>({
  table,
  title,
  description,
  actions,
  toolbar,
  tools,
  toolIcons,
  providerToolIcons,
  labels,
  loading,
  onRefresh,
  hasSearch,
  searchVisible,
  onToggleSearch,
  density,
  onDensityChange,
  columnSettingReady,
  columnOrder,
  columnPinning,
  onOrderChange,
  onPinningChange,
  onResetColumnSettings,
  selectionContext,
  selectionActions,
}: ProTableToolbarProps<TData>): React.JSX.Element | null {
  const customToolbar = isFunction(toolbar) ? toolbar(table) : toolbar;
  const resolvedTools = tools === false ? [] : (tools ?? DEFAULT_TOOLS);
  const refreshIcon = useAnimatedIcon({ initial: false, hover: false, enabled: !loading });
  const densityIcon = useAnimatedIcon({ initial: true, hover: true });
  const searchIcon = useAnimatedIcon({ initial: true, hover: true });
  const clearIcon = useAnimatedIcon({ initial: true, hover: true });

  const builtInTools = React.useMemo(() => {
    if (customToolbar !== undefined) {
      return null;
    }

    const nodes = resolvedTools
      .map((tool) => {
        switch (tool) {
          case "refresh": {
            if (!onRefresh) return null;
            const customIcon = toolIcons?.refresh ?? providerToolIcons?.refresh;

            return (
              <Tooltip key="tool-refresh">
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      loading={loading}
                      loadingIcon={
                        customIcon ?? (
                          <RefreshCwIcon
                            size={16}
                            isAnimated={false}
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                        )
                      }
                      onClick={onRefresh}
                      aria-label={labels.refresh}
                      {...refreshIcon.triggerProps}
                    />
                  }
                >
                  {customIcon ?? (
                    <RefreshCwIcon {...refreshIcon.iconProps} size={16} className="size-4" />
                  )}
                </TooltipTrigger>
                <TooltipContent>{labels.refresh}</TooltipContent>
              </Tooltip>
            );
          }

          case "density": {
            const customIcon = toolIcons?.density ?? providerToolIcons?.density;

            return (
              <DropdownMenu key="tool-density">
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <DropdownMenuTrigger
                        render={
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            aria-label={labels.density}
                            {...densityIcon.triggerProps}
                          />
                        }
                      />
                    }
                  >
                    {customIcon ?? (
                      <AlignJustifyIcon {...densityIcon.iconProps} size={16} className="size-4" />
                    )}
                  </TooltipTrigger>
                  <TooltipContent>{labels.density}</TooltipContent>
                </Tooltip>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>{labels.density}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup
                      value={density}
                      onValueChange={(value) => {
                        if (value === "compact" || value === "default" || value === "comfortable") {
                          onDensityChange(value);
                        }
                      }}
                    >
                      <DropdownMenuRadioItem value="compact" closeOnClick>
                        {labels.densityCompact}
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="default" closeOnClick>
                        {labels.densityDefault}
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="comfortable" closeOnClick>
                        {labels.densityComfortable}
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            );
          }

          case "column": {
            const customIcon = toolIcons?.column ?? providerToolIcons?.column;

            return (
              <ProTableColumnSetting
                key="tool-column"
                table={table}
                labels={labels}
                disabled={!columnSettingReady}
                icon={customIcon}
                columnOrder={columnOrder}
                columnPinning={columnPinning}
                onOrderChange={onOrderChange}
                onPinningChange={onPinningChange}
                onReset={onResetColumnSettings}
              />
            );
          }

          case "searchToggle": {
            if (!hasSearch) return null;

            const customIcon =
              toolIcons?.searchToggle?.(searchVisible) ??
              providerToolIcons?.searchToggle?.(searchVisible);

            const label = searchVisible ? labels.hideSearch : labels.showSearch;

            return (
              <Tooltip key="tool-search-toggle">
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant={searchVisible ? "secondary" : "outline"}
                      size="icon-sm"
                      aria-pressed={searchVisible}
                      aria-label={label}
                      onClick={onToggleSearch}
                      {...searchIcon.triggerProps}
                    />
                  }
                >
                  {customIcon ?? (
                    <SearchIcon {...searchIcon.iconProps} size={16} className="size-4" />
                  )}
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
              </Tooltip>
            );
          }
        }
      })
      .filter(Boolean);

    if (nodes.length === 0) return null;

    return <div className="flex items-center gap-1.5">{nodes}</div>;
  }, [
    columnOrder,
    columnPinning,
    columnSettingReady,
    customToolbar,
    density,
    densityIcon,
    hasSearch,
    labels,
    loading,
    onDensityChange,
    onOrderChange,
    onPinningChange,
    onRefresh,
    onResetColumnSettings,
    onToggleSearch,
    providerToolIcons,
    refreshIcon,
    resolvedTools,
    searchIcon,
    searchVisible,
    table,
    toolIcons,
  ]);

  const rightRegion = customToolbar !== undefined ? customToolbar : builtInTools;
  const hasTopBar = Boolean(title || description || actions || rightRegion);
  const hasSelection = selectionContext.selectedRows.length > 0;

  if (!hasTopBar && !hasSelection) {
    return null;
  }

  return (
    <>
      {hasTopBar && (
        <div
          data-slot="pro-table-toolbar"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            {(title || description) && (
              <div className="min-w-0">
                {title && (
                  <div className="truncate text-sm font-semibold tracking-tight text-foreground">
                    {title}
                  </div>
                )}
                {description && (
                  <div className="truncate text-xs text-muted-foreground">{description}</div>
                )}
              </div>
            )}
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
          {rightRegion && <div className="ml-auto flex items-center gap-2">{rightRegion}</div>}
        </div>
      )}

      {hasSelection && (
        <div
          data-slot="pro-table-selection-bar"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/50 px-4 py-2 text-sm"
        >
          <div className="flex items-center gap-2 font-medium text-foreground tabular-nums">
            <span>{labels.selectedCount(selectionContext.selectedRows.length)}</span>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-muted-foreground hover:text-foreground"
              {...clearIcon.getTriggerProps({ onClick: selectionContext.clearSelection })}
            >
              <XIcon {...clearIcon.iconProps} size={12} className="size-3" />
              <span>{labels.clearSelection}</span>
            </Button>
          </div>
          {selectionActions && (
            <div className="flex flex-wrap items-center gap-2">
              {selectionActions(selectionContext)}
            </div>
          )}
        </div>
      )}
    </>
  );
}
