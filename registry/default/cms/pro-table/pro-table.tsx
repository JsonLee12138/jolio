"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type Column,
  type ColumnDef,
  type ExpandedState,
  type Row,
  type RowSelectionState,
  type SortingState,
  type Table as TanStackTable,
} from "@tanstack/react-table";
import {
  AlertCircleIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  InboxIcon,
} from "lucide-react";
import { RowActionBar } from "@/components/cms/row-action-bar";
import { SearchForm, type SearchFormValues } from "@/components/cms/search-form";
import { buildInitialValues, cleanSearchValues } from "@/components/cms/search-form/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn, isBoolean, isFunction, isNumber, isString } from "@/lib/utils";
import { useColumnSettings } from "./column-setting-store";
import { ProTablePagination } from "./pagination";
import { DEFAULT_PRO_TABLE_LABELS, useProTableConfig } from "./provider";
import { ProTableToolbar } from "./toolbar";
import type {
  ProTableAlign,
  ProTableDensity,
  ProTableEnumOption,
  ProTableLabels,
  ProTablePaginationState,
  ProTableProps,
  ProTableSelectionContext,
} from "./types";
import {
  deriveSearchFields,
  getAlignClassName,
  getColumnId,
  getColumnTitle,
  getPinnedCellClassName,
  getPinnedCellStyle,
  isEmptyFilterValue,
  matchesClientSearchValues,
  mergeLoading,
  useColumnEnumMap,
} from "./utils";

function CopyableCellValue({
  value,
  displayContent,
  ellipsis,
  hintLabel,
  successLabel,
  align = "left",
}: {
  value: string;
  displayContent: React.ReactNode;
  ellipsis?: boolean;
  hintLabel: string;
  successLabel: string;
  align?: ProTableAlign;
}): React.JSX.Element {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);

    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }

      setCopied(true);
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  };

  const tooltipText = copied ? successLabel : ellipsis ? `${value} · ${hintLabel}` : hintLabel;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <button
            type="button"
            data-slot="pro-table-copy-cell"
            aria-label={`${value} (${hintLabel})`}
            onClick={(event) => void handleCopy(event)}
            className={cn(
              "inline-flex max-w-full cursor-pointer items-center border-b border-dashed border-transparent pb-px transition-colors hover:border-foreground/75 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none tabular-nums",
              align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left",
              ellipsis && "block max-w-60 truncate",
              copied && "border-primary text-primary",
            )}
          />
        }
      >
        {displayContent}
      </TooltipTrigger>
      <TooltipContent>{tooltipText}</TooltipContent>
    </Tooltip>
  );
}

function SortableColumnHeader<TData>({
  column,
  title,
  align = "left",
}: {
  column: Column<TData, unknown>;
  title: string;
  align?: ProTableAlign;
}): React.JSX.Element {
  const sorted = column.getIsSorted();

  const justifyClass =
    align === "right" ? "justify-end" : align === "center" ? "justify-center" : "justify-start";

  return (
    <button
      type="button"
      onClick={column.getToggleSortingHandler()}
      className={cn(
        "inline-flex w-full items-center gap-1.5 font-medium text-foreground transition-colors hover:text-foreground/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        justifyClass,
      )}
    >
      <span className="truncate">{title}</span>
      {sorted === "asc" ? (
        <ArrowUpIcon className="size-3.5 shrink-0" aria-hidden="true" />
      ) : sorted === "desc" ? (
        <ArrowDownIcon className="size-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <ChevronsUpDownIcon
          className="size-3.5 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

function ProTableSelectHeader<TData>({
  table,
}: {
  table: TanStackTable<TData>;
}): React.JSX.Element {
  return (
    <Checkbox
      checked={table.getIsAllPageRowsSelected()}
      indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
      onCheckedChange={(value) => table.toggleAllPageRowsSelected(Boolean(value))}
      aria-label="Select all rows"
    />
  );
}

function ProTableSelectCell<TData>({ row }: { row: Row<TData> }): React.JSX.Element {
  return (
    <Checkbox
      checked={row.getIsSelected()}
      disabled={!row.getCanSelect()}
      onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
      aria-label="Select row"
    />
  );
}

const DENSITY_CELL_CLASS: Record<ProTableDensity, string> = {
  compact: "px-2.5 py-1.5 text-xs",
  default: "px-3 py-2.5 text-sm",
  comfortable: "px-4 py-3.5 text-sm",
};

const DENSITY_HEAD_CLASS: Record<ProTableDensity, string> = {
  compact: "h-8 px-2.5 text-xs",
  default: "h-10 px-3 text-sm",
  comfortable: "h-11 px-4 text-sm",
};

/**
 * Full-featured CMS ProTable powered by `@tanstack/react-table` v8, Jolio UI primitives,
 * `@/components/cms/search-form`, and `@/components/cms/row-action-bar`.
 */
export function ProTable<TData, TParams extends SearchFormValues = SearchFormValues>({
  columns,
  data,
  loading,
  loadingText,
  error,
  getRowId,
  title,
  description,
  actions,
  align: tableAlignProp,
  headerAlign: tableHeaderAlignProp,
  toolbar,
  tools,
  toolIcons,
  onRefresh,
  search,
  pagination: paginationProp,
  defaultPageSize = 10,
  pageSizeOptions: pageSizeOptionsProp,
  manualPagination: manualPaginationProp,
  manualSorting: manualSortingProp,
  manualFiltering: manualFilteringProp,
  onPaginationChange,
  sorting: sortingProp,
  onSortingChange,
  enableRowSelection = false,
  rowSelection: rowSelectionProp,
  onRowSelectionChange,
  selectionActions,
  renderSubComponent,
  getRowCanExpand,
  getSubRows,
  density: densityProp,
  defaultDensity,
  onDensityChange,
  columnSettings: controlledColumnSettings,
  onColumnSettingsChange,
  columnSettingKey,
  columnSettingStore,
  maxHeight,
  emptyState,
  errorState,
  labels: labelsProp,
  className,
  style,
}: ProTableProps<TData, TParams>): React.JSX.Element {
  const providerConfig = useProTableConfig();

  const labels = React.useMemo<ProTableLabels>(
    () => ({
      ...DEFAULT_PRO_TABLE_LABELS,
      ...providerConfig.labels,
      ...labelsProp,
    }),
    [labelsProp, providerConfig.labels],
  );

  const isLoading = mergeLoading(loading);
  const pageSizeOptions = pageSizeOptionsProp ?? providerConfig.pageSizeOptions ?? [10, 20, 30, 50];
  const resolvedDefaultDensity = defaultDensity ?? providerConfig.density ?? "default";
  const defaultAlign: ProTableAlign = tableAlignProp ?? providerConfig.align ?? "left";

  const defaultHeaderAlign: ProTableAlign | undefined =
    tableHeaderAlignProp ?? providerConfig.headerAlign;

  const enumMap = useColumnEnumMap(columns);
  const searchConfig = search === false || search?.hidden ? undefined : search;

  const derivedSearchFields = React.useMemo(
    () =>
      search === false || search?.hidden
        ? []
        : deriveSearchFields<TData, TParams>(columns, searchConfig?.fields, enumMap),
    [columns, enumMap, search, searchConfig?.fields],
  );

  const hasSearchFields = derivedSearchFields.length > 0;

  const [searchVisible, setSearchVisible] = React.useState<boolean>(
    searchConfig?.defaultVisible ?? true,
  );

  const [searchFormResetNonce, setSearchFormResetNonce] = React.useState(0);

  const initialClientSearch = React.useMemo(() => {
    const initial = buildInitialValues(derivedSearchFields, searchConfig?.defaultValues);

    return cleanSearchValues(initial, derivedSearchFields, {
      omitEmpty: searchConfig?.omitEmpty ?? true,
      trim: searchConfig?.trim ?? true,
    });
  }, [
    derivedSearchFields,
    searchConfig?.defaultValues,
    searchConfig?.omitEmpty,
    searchConfig?.trim,
  ]);

  const [internalSearchValues, setInternalSearchValues] =
    React.useState<Partial<TParams>>(initialClientSearch);

  const isManualFiltering =
    manualFilteringProp ?? Boolean(searchConfig?.onSearch && searchConfig?.values !== undefined);

  const isManualPagination = manualPaginationProp ?? Boolean(onPaginationChange);
  const isManualSorting = manualSortingProp ?? Boolean(onSortingChange);

  const [internalPagination, setInternalPagination] = React.useState<ProTablePaginationState>({
    page: 1,
    pageSize: defaultPageSize,
    total: data.length,
  });

  const [internalSorting, setInternalSorting] = React.useState<SortingState>([]);
  const [internalRowSelection, setInternalRowSelection] = React.useState<RowSelectionState>({});
  const [expanded, setExpanded] = React.useState<ExpandedState>({});

  const resolvedSorting = sortingProp ?? internalSorting;
  const resolvedRowSelection = rowSelectionProp ?? internalRowSelection;

  const tableColumnsMeta = React.useMemo(() => {
    return columns
      .map((col, idx) => ({ col, id: getColumnId(col, idx) }))
      .filter(({ col }) => !col.meta?.hideInTable);
  }, [columns]);

  const availableColumnIds = React.useMemo(
    () => tableColumnsMeta.map((entry) => entry.id),
    [tableColumnsMeta],
  );

  const {
    settings: columnSettings,
    isReady: columnSettingReady,
    updateSettings: updateColumnSettings,
    resetSettings: resetColumnSettings,
  } = useColumnSettings({
    availableColumnIds,
    columnSettingKey,
    store: columnSettingStore ?? providerConfig.columnSettingStore,
    controlledSettings: controlledColumnSettings,
    onControlledChange: onColumnSettingsChange,
    defaultDensity: resolvedDefaultDensity,
  });

  const resolvedDensity: ProTableDensity =
    densityProp ?? columnSettings.density ?? resolvedDefaultDensity;

  const handleDensityChange = React.useCallback(
    (nextDensity: ProTableDensity) => {
      onDensityChange?.(nextDensity);

      if (densityProp === undefined) {
        updateColumnSettings((prev) => ({
          ...prev,
          density: nextDensity,
        }));
      }
    },
    [densityProp, onDensityChange, updateColumnSettings],
  );

  const activeClientFilters = searchConfig?.values ?? internalSearchValues;

  const filteredData = React.useMemo(() => {
    if (isManualFiltering) {
      return data;
    }

    if (searchConfig?.clientFilterFn) {
      return data.filter((row) => searchConfig.clientFilterFn!(row, activeClientFilters));
    }

    if (Object.keys(activeClientFilters).length === 0) {
      return data;
    }

    return data.filter((row) =>
      matchesClientSearchValues(row, activeClientFilters, derivedSearchFields),
    );
  }, [activeClientFilters, data, derivedSearchFields, isManualFiltering, searchConfig]);

  const resolvedPagination = React.useMemo<ProTablePaginationState | false>(() => {
    if (paginationProp === false) return false;

    if (paginationProp) return paginationProp;
    const total = filteredData.length;
    const maxPage = Math.max(1, Math.ceil(total / internalPagination.pageSize));
    const clampedPage = Math.min(internalPagination.page, maxPage);

    return {
      page: clampedPage,
      pageSize: internalPagination.pageSize,
      total,
    };
  }, [filteredData.length, internalPagination.page, internalPagination.pageSize, paginationProp]);

  const handlePaginationChange = React.useCallback(
    (next: ProTablePaginationState) => {
      if (onPaginationChange) {
        onPaginationChange(next);

        return;
      }

      setInternalPagination((prev) => ({
        ...prev,
        page: next.page,
        pageSize: next.pageSize,
      }));
    },
    [onPaginationChange],
  );

  const enhancedDataColumns = React.useMemo<ColumnDef<TData>[]>(() => {
    return tableColumnsMeta.map(({ col, id }) => {
      const meta = col.meta;
      const titleText = getColumnTitle(col, id);
      const cellAlign: ProTableAlign = meta?.align ?? defaultAlign;

      const resolvedHeaderAlign: ProTableAlign =
        meta?.headerAlign ?? defaultHeaderAlign ?? cellAlign;

      const colEnum: ProTableEnumOption[] | undefined = enumMap.get(id);
      const enumLookup = colEnum ? new Map(colEnum.map((opt) => [opt.value, opt])) : null;

      const hasAccessor = "accessorKey" in col || "accessorFn" in col;
      const canSort = col.enableSorting ?? hasAccessor;

      const resolvedHeader =
        canSort && (isString(col.header) || col.header === undefined)
          ? ({ column }: { column: Column<TData, unknown> }) => (
              <SortableColumnHeader column={column} title={titleText} align={resolvedHeaderAlign} />
            )
          : col.header;

      let resolvedCell: ColumnDef<TData>["cell"] = col.cell;

      if (resolvedCell === undefined && meta?.rowActions) {
        const rowActionsMeta = meta.rowActions;
        resolvedCell = ({ row }) => {
          const rowPinnedKeys = isFunction(rowActionsMeta.pinnedKeys)
            ? rowActionsMeta.pinnedKeys(row.original)
            : rowActionsMeta.pinnedKeys;

          const rowOverflowKeys = isFunction(rowActionsMeta.overflowKeys)
            ? rowActionsMeta.overflowKeys(row.original)
            : rowActionsMeta.overflowKeys;

          return (
            <RowActionBar<TData>
              context={row.original}
              items={rowActionsMeta.items(row.original)}
              overflowStrategy={rowActionsMeta.overflowStrategy}
              showCount={rowActionsMeta.showCount}
              minVisible={rowActionsMeta.minVisible}
              pinnedKeys={rowPinnedKeys}
              overflowKeys={rowOverflowKeys}
              minContainerWidth={rowActionsMeta.minContainerWidth}
              align={cellAlign}
              buttonProps={rowActionsMeta.buttonProps}
              moreButtonProps={rowActionsMeta.moreButtonProps}
            />
          );
        };
      } else if (
        resolvedCell === undefined &&
        Boolean(meta?.valueEnum || meta?.ellipsis || meta?.copyable)
      ) {
        resolvedCell = ({ getValue }) => {
          const rawVal = getValue();

          const rawStr =
            rawVal === undefined || rawVal === null
              ? ""
              : isString(rawVal) || isNumber(rawVal) || isBoolean(rawVal)
                ? String(rawVal)
                : "";

          const matchedOption = enumLookup ? enumLookup.get(rawStr) : undefined;
          const displayLabel = matchedOption ? matchedOption.label : rawStr || "-";

          let content: React.ReactNode = displayLabel;

          if (matchedOption && meta?.renderAsBadge) {
            content = (
              <Badge variant={matchedOption.badgeVariant ?? "secondary"}>{displayLabel}</Badge>
            );
          }

          if (meta?.copyable && rawStr) {
            return (
              <CopyableCellValue
                value={rawStr}
                displayContent={content}
                ellipsis={meta.ellipsis}
                hintLabel={labels.copyHint}
                successLabel={labels.copySuccess}
                align={cellAlign}
              />
            );
          }

          if (meta?.ellipsis && displayLabel !== "-") {
            return (
              <Tooltip>
                <TooltipTrigger
                  render={<span className="block max-w-60 truncate">{displayLabel}</span>}
                />
                <TooltipContent>{displayLabel}</TooltipContent>
              </Tooltip>
            );
          }

          return content;
        };
      }

      // SAFETY: Enhanced header/cell properties preserve `ColumnDef<TData>` structure.
      return {
        ...col,
        id,
        header: resolvedHeader,
        cell: resolvedCell,
      } as ColumnDef<TData>;
    });
  }, [
    defaultAlign,
    defaultHeaderAlign,
    enumMap,
    labels.copyHint,
    labels.copySuccess,
    tableColumnsMeta,
  ]);

  const resolvedColumns = React.useMemo<ColumnDef<TData>[]>(() => {
    const prefixCols: ColumnDef<TData>[] = [];

    if (renderSubComponent || getSubRows) {
      prefixCols.push({
        id: "__expand__",
        size: 40,
        enableSorting: false,
        enableHiding: false,
        header: () => <span className="sr-only">{labels.expandRow}</span>,
        cell: ({ row }) => {
          const canExpand = row.getCanExpand();

          if (!canExpand) return null;
          const isExpanded = row.getIsExpanded();

          return (
            <Button
              type="button"
              variant="plain"
              size="icon-xs"
              aria-expanded={isExpanded}
              aria-label={isExpanded ? labels.collapseRow : labels.expandRow}
              onClick={row.getToggleExpandedHandler()}
            >
              {isExpanded ? (
                <ChevronDownIcon className="size-3.5" aria-hidden="true" />
              ) : (
                <ChevronRightIcon className="size-3.5" aria-hidden="true" />
              )}
            </Button>
          );
        },
      });
    }

    if (enableRowSelection) {
      prefixCols.push({
        id: "__select__",
        size: 40,
        enableSorting: false,
        enableHiding: false,
        header: ProTableSelectHeader,
        cell: ProTableSelectCell,
      });
    }

    return [...prefixCols, ...enhancedDataColumns];
  }, [
    enableRowSelection,
    enhancedDataColumns,
    getSubRows,
    labels.collapseRow,
    labels.expandRow,
    renderSubComponent,
  ]);

  const tablePaginationState = React.useMemo(
    () => ({
      pageIndex: resolvedPagination ? Math.max(0, resolvedPagination.page - 1) : 0,
      pageSize: resolvedPagination ? resolvedPagination.pageSize : filteredData.length || 10,
    }),
    [filteredData.length, resolvedPagination],
  );

  const table = useReactTable({
    data: filteredData,
    columns: resolvedColumns,
    getRowId,
    getSubRows,
    getRowCanExpand: getRowCanExpand ?? (renderSubComponent ? () => true : undefined),
    enableRowSelection,
    manualPagination: isManualPagination,
    manualSorting: isManualSorting,
    manualFiltering: true,
    pageCount:
      isManualPagination && resolvedPagination
        ? Math.max(
            1,
            Math.ceil(resolvedPagination.total / Math.max(1, resolvedPagination.pageSize)),
          )
        : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: isManualSorting ? undefined : getSortedRowModel(),
    getPaginationRowModel:
      !isManualPagination && resolvedPagination !== false ? getPaginationRowModel() : undefined,
    getExpandedRowModel: renderSubComponent || getSubRows ? getExpandedRowModel() : undefined,
    onSortingChange: (updater) => {
      const next = isFunction(updater) ? updater(resolvedSorting) : updater;

      if (onSortingChange) {
        onSortingChange(next);
      } else {
        setInternalSorting(next);
        setInternalPagination((prev) => ({ ...prev, page: 1 }));
      }
    },
    onExpandedChange: setExpanded,
    onColumnVisibilityChange: (updater) => {
      const next = isFunction(updater) ? updater(columnSettings.columnVisibility) : updater;

      updateColumnSettings((prev) => ({ ...prev, columnVisibility: next }));
    },
    onColumnOrderChange: (updater) => {
      const next = isFunction(updater) ? updater(columnSettings.columnOrder) : updater;
      updateColumnSettings((prev) => ({ ...prev, columnOrder: next }));
    },
    onColumnPinningChange: (updater) => {
      const next = isFunction(updater) ? updater(columnSettings.columnPinning) : updater;

      updateColumnSettings((prev) => ({ ...prev, columnPinning: next }));
    },
    onRowSelectionChange: (updater) => {
      const next = isFunction(updater) ? updater(resolvedRowSelection) : updater;

      if (rowSelectionProp === undefined) {
        setInternalRowSelection(next);
      }

      if (onRowSelectionChange) {
        const selectedRows = table
          .getRowModel()
          .rows.filter((row) => Boolean(next[row.id]))
          .map((row) => row.original);

        onRowSelectionChange(next, {
          selectedRows,
          selectedRowIds: Object.keys(next).filter((key) => Boolean(next[key])),
          clearSelection: () => {
            if (rowSelectionProp === undefined) {
              setInternalRowSelection({});
            }

            onRowSelectionChange(
              {},
              {
                selectedRows: [],
                selectedRowIds: [],
                clearSelection: () => undefined,
              },
            );
          },
        });
      }
    },
    state: {
      sorting: resolvedSorting,
      columnVisibility: columnSettings.columnVisibility,
      columnOrder: columnSettings.columnOrder,
      columnPinning: columnSettings.columnPinning,
      rowSelection: resolvedRowSelection,
      expanded,
      pagination: tablePaginationState,
    },
  });

  const bodyRef = React.useRef<HTMLDivElement | null>(null);

  const [scrollEdges, setScrollEdges] = React.useState<{
    canScrollLeft: boolean;
    canScrollRight: boolean;
    containerWidth: number;
  }>({ canScrollLeft: false, canScrollRight: false, containerWidth: 0 });

  React.useEffect(() => {
    const container = bodyRef.current?.querySelector<HTMLElement>('[data-slot="table-container"]');

    if (!container) return;

    const updateScrollEdges = () => {
      const canScrollLeft = container.scrollLeft > 1;

      const canScrollRight =
        container.scrollWidth - container.clientWidth - container.scrollLeft > 1;

      const containerWidth = Math.round(container.clientWidth);
      setScrollEdges((prev) => {
        if (
          prev.canScrollLeft === canScrollLeft &&
          prev.canScrollRight === canScrollRight &&
          prev.containerWidth === containerWidth
        ) {
          return prev;
        }

        return { canScrollLeft, canScrollRight, containerWidth };
      });
    };

    updateScrollEdges();
    container.addEventListener("scroll", updateScrollEdges, { passive: true });

    let observer: ResizeObserver | undefined;

    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(updateScrollEdges);
      observer.observe(container);
    }

    return () => {
      container.removeEventListener("scroll", updateScrollEdges);
      observer?.disconnect();
    };
  }, [data.length, columnSettings]);

  const selectionContext = React.useMemo<ProTableSelectionContext<TData>>(() => {
    const selectedModel = table.getSelectedRowModel().rows;
    const selectedRows = selectedModel.map((r) => r.original);

    const selectedRowIds = Object.keys(resolvedRowSelection).filter((k) =>
      Boolean(resolvedRowSelection[k]),
    );

    return {
      selectedRows,
      selectedRowIds,
      clearSelection: () => {
        if (rowSelectionProp === undefined) {
          setInternalRowSelection({});
        }

        onRowSelectionChange?.(
          {},
          {
            selectedRows: [],
            selectedRowIds: [],
            clearSelection: () => undefined,
          },
        );
      },
    };
  }, [onRowSelectionChange, resolvedRowSelection, rowSelectionProp, table]);

  const handleSearchSubmit = React.useCallback(
    (values: Partial<TParams>) => {
      if (!isManualFiltering) {
        setInternalSearchValues(values);
      }

      if (!isManualPagination) {
        setInternalPagination((prev) => ({ ...prev, page: 1 }));
      }

      searchConfig?.onSearch?.(values);
    },
    [isManualFiltering, isManualPagination, searchConfig],
  );

  const handleSearchReset = React.useCallback(
    (values: Partial<TParams>) => {
      if (!isManualFiltering) {
        setInternalSearchValues(values);
      }

      if (!isManualPagination) {
        setInternalPagination((prev) => ({ ...prev, page: 1 }));
      }

      searchConfig?.onReset?.(values);
    },
    [isManualFiltering, isManualPagination, searchConfig],
  );

  const handleEmptyResetFilters = React.useCallback(() => {
    setInternalSearchValues({});

    if (!isManualPagination) {
      setInternalPagination((prev) => ({ ...prev, page: 1 }));
    }

    setSearchFormResetNonce((n) => n + 1);
    searchConfig?.onValuesChange?.({});
    searchConfig?.onReset?.({});
  }, [isManualPagination, searchConfig]);

  const rows = table.getRowModel().rows;
  const visibleLeafColumnCount = Math.max(1, table.getVisibleLeafColumns().length);

  const hasActiveFilters = Object.values(activeClientFilters).some(
    (value) => !isEmptyFilterValue(value),
  );

  const hasError = error !== undefined && error !== null;

  const resolvedMaxHeight = isNumber(maxHeight) ? `${maxHeight}px` : maxHeight;

  const {
    fields: _ignoredFields,
    hidden: _ignoredHidden,
    defaultVisible: _ignoredDefaultVisible,
    clientFilterFn: _ignoredClientFilterFn,
    className: searchClassName,
    onSearch: _ignoredOnSearch,
    onReset: _ignoredOnReset,
    loading: searchLoading,
    ...forwardedSearchProps
  } = searchConfig ?? {};

  void _ignoredFields;
  void _ignoredHidden;
  void _ignoredDefaultVisible;
  void _ignoredClientFilterFn;
  void _ignoredOnSearch;
  void _ignoredOnReset;

  return (
    <TooltipProvider>
      <div
        data-slot="pro-table"
        data-density={resolvedDensity}
        className={cn("flex w-full min-w-0 flex-col gap-4", className)}
        style={style}
      >
        {searchConfig !== undefined && hasSearchFields && searchVisible && (
          <SearchForm<TParams>
            key={searchFormResetNonce}
            fields={derivedSearchFields}
            loading={searchLoading ?? isLoading}
            onSearch={handleSearchSubmit}
            onReset={handleSearchReset}
            className={searchClassName}
            {...forwardedSearchProps}
          />
        )}

        <div
          data-slot="pro-table-surface"
          className="flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground"
        >
          <ProTableToolbar
            table={table}
            title={title}
            description={description}
            actions={actions}
            toolbar={toolbar}
            tools={tools}
            toolIcons={toolIcons}
            providerToolIcons={providerConfig.toolIcons}
            labels={labels}
            loading={isLoading}
            onRefresh={onRefresh}
            hasSearch={Boolean(searchConfig && hasSearchFields)}
            searchVisible={searchVisible}
            onToggleSearch={() => setSearchVisible((prev) => !prev)}
            density={resolvedDensity}
            onDensityChange={handleDensityChange}
            columnSettingReady={columnSettingReady}
            columnOrder={columnSettings.columnOrder}
            columnPinning={columnSettings.columnPinning}
            onOrderChange={(nextOrder) =>
              updateColumnSettings((prev) => ({ ...prev, columnOrder: nextOrder }))
            }
            onPinningChange={(nextPinning) =>
              updateColumnSettings((prev) => ({ ...prev, columnPinning: nextPinning }))
            }
            onResetColumnSettings={resetColumnSettings}
            selectionContext={selectionContext}
            selectionActions={selectionActions}
          />

          <div
            ref={bodyRef}
            data-slot="pro-table-body"
            aria-busy={isLoading ? "true" : undefined}
            style={
              // SAFETY: React.CSSProperties omits CSS custom properties used for bounded table scroll height.
              resolvedMaxHeight
                ? ({ "--pro-table-max-h": resolvedMaxHeight } as React.CSSProperties)
                : undefined
            }
            className={cn(
              "relative w-full min-w-0",
              resolvedMaxHeight &&
                "[&>[data-slot=table-container]]:max-h-(--pro-table-max-h) [&>[data-slot=table-container]]:overflow-auto",
            )}
          >
            {isLoading && rows.length > 0 && !hasError && (
              <div
                data-slot="pro-table-loading-overlay"
                role="status"
                aria-live="polite"
                className="absolute inset-0 z-40 flex items-center justify-center bg-background/65 backdrop-blur-[2px] transition-opacity"
              >
                <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-card/95 px-3.5 py-2 text-xs font-medium text-foreground shadow-sm">
                  <Spinner className="size-4 text-primary" aria-hidden="true" />
                  <span>{loadingText ?? labels.loadingText}</span>
                </div>
              </div>
            )}

            <Table>
              <TableHeader
                className={cn(
                  resolvedMaxHeight && "sticky top-0 z-20 bg-card shadow-[0_1px_0_var(--border)]",
                )}
              >
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="hover:bg-transparent">
                    {headerGroup.headers.map((header) => {
                      const isSystemCol =
                        header.column.id === "__select__" || header.column.id === "__expand__";

                      const headerMeta = header.column.columnDef.meta;

                      const cellAlign: ProTableAlign = isSystemCol
                        ? "center"
                        : (headerMeta?.align ?? defaultAlign);

                      const headerAlign: ProTableAlign = isSystemCol
                        ? "center"
                        : (headerMeta?.headerAlign ?? defaultHeaderAlign ?? cellAlign);

                      return (
                        <TableHead
                          key={header.id}
                          style={{
                            ...(isSystemCol ? { width: "40px" } : undefined),
                            ...getPinnedCellStyle(header.column, true),
                          }}
                          className={cn(
                            DENSITY_HEAD_CLASS[resolvedDensity],
                            getAlignClassName(headerAlign),
                            getPinnedCellClassName(header.column, {
                              isHeader: true,
                              canScrollLeft: scrollEdges.canScrollLeft,
                              canScrollRight: scrollEdges.canScrollRight,
                            }),
                          )}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>

              <TableBody>
                {hasError ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={visibleLeafColumnCount}
                      className="p-0 align-top whitespace-normal"
                    >
                      <div
                        style={
                          scrollEdges.containerWidth > 0
                            ? { width: `${scrollEdges.containerWidth}px`, maxWidth: "100%" }
                            : undefined
                        }
                        className="sticky left-0 box-border min-w-0 overflow-hidden break-words whitespace-normal"
                      >
                        {isFunction(errorState)
                          ? errorState(error, onRefresh)
                          : (errorState ?? (
                              <Empty className="py-10">
                                <EmptyHeader>
                                  <EmptyMedia variant="icon">
                                    <AlertCircleIcon
                                      className="size-4 text-destructive"
                                      aria-hidden="true"
                                    />
                                  </EmptyMedia>
                                  <EmptyTitle>{labels.errorTitle}</EmptyTitle>
                                  <EmptyDescription>
                                    {error instanceof Error
                                      ? error.message
                                      : labels.errorDescription}
                                  </EmptyDescription>
                                </EmptyHeader>
                                {onRefresh && (
                                  <EmptyContent>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="sm"
                                      onClick={onRefresh}
                                    >
                                      {labels.retry}
                                    </Button>
                                  </EmptyContent>
                                )}
                              </Empty>
                            ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : isLoading && rows.length === 0 ? (
                  Array.from({ length: 5 }).map((_, rowIdx) => (
                    <TableRow key={`skeleton-row-${rowIdx}`} className="hover:bg-transparent">
                      {table.getVisibleLeafColumns().map((col) => (
                        <TableCell key={col.id} className={DENSITY_CELL_CLASS[resolvedDensity]}>
                          <Skeleton className="h-4 w-full max-w-36" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : rows.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      colSpan={visibleLeafColumnCount}
                      className="p-0 align-top whitespace-normal"
                    >
                      <div
                        style={
                          scrollEdges.containerWidth > 0
                            ? { width: `${scrollEdges.containerWidth}px`, maxWidth: "100%" }
                            : undefined
                        }
                        className="sticky left-0 box-border min-w-0 overflow-hidden break-words whitespace-normal"
                      >
                        {emptyState ?? (
                          <Empty className="py-10">
                            <EmptyHeader>
                              <EmptyMedia variant="icon">
                                <InboxIcon className="size-4" aria-hidden="true" />
                              </EmptyMedia>
                              <EmptyTitle>{labels.emptyTitle}</EmptyTitle>
                              <EmptyDescription>{labels.emptyDescription}</EmptyDescription>
                            </EmptyHeader>
                            {hasActiveFilters && (
                              <EmptyContent>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={handleEmptyResetFilters}
                                >
                                  {labels.resetFilters}
                                </Button>
                              </EmptyContent>
                            )}
                          </Empty>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <React.Fragment key={row.id}>
                      <TableRow
                        data-state={row.getIsSelected() ? "selected" : undefined}
                        className="group/table-row"
                      >
                        {row.getVisibleCells().map((cell) => {
                          const isSystemCol =
                            cell.column.id === "__select__" || cell.column.id === "__expand__";

                          const align: ProTableAlign = isSystemCol
                            ? "center"
                            : (cell.column.columnDef.meta?.align ?? defaultAlign);

                          return (
                            <TableCell
                              key={cell.id}
                              style={getPinnedCellStyle(cell.column, false)}
                              className={cn(
                                DENSITY_CELL_CLASS[resolvedDensity],
                                getAlignClassName(align),
                                getPinnedCellClassName(cell.column, {
                                  isHeader: false,
                                  canScrollLeft: scrollEdges.canScrollLeft,
                                  canScrollRight: scrollEdges.canScrollRight,
                                }),
                              )}
                            >
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          );
                        })}
                      </TableRow>
                      {row.getIsExpanded() && renderSubComponent && (
                        <TableRow className="bg-muted/30 hover:bg-muted/30">
                          <TableCell
                            colSpan={visibleLeafColumnCount}
                            className="p-0 align-top whitespace-normal"
                          >
                            <div
                              data-slot="pro-table-expanded-content"
                              style={
                                scrollEdges.containerWidth > 0
                                  ? { width: `${scrollEdges.containerWidth}px`, maxWidth: "100%" }
                                  : undefined
                              }
                              className="sticky left-0 box-border min-w-0 overflow-hidden p-4 break-words whitespace-normal"
                            >
                              {renderSubComponent({ row })}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {resolvedPagination !== false && !hasError && (
            <ProTablePagination
              pagination={resolvedPagination}
              pageSizeOptions={pageSizeOptions}
              disabled={isLoading}
              labels={labels}
              onChange={handlePaginationChange}
            />
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}
