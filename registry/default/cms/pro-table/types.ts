import type * as React from "react";
import type {
  ColumnDef,
  ColumnOrderState,
  ColumnPinningState,
  Row,
  RowData,
  RowSelectionState,
  SortingState,
  Table as TanStackTable,
  VisibilityState,
} from "@tanstack/react-table";
import type {
  RowActionButtonProps,
  RowActionItem,
  RowActionMoreButtonProps,
  RowActionOverflowStrategy,
} from "@/components/cms/row-action-bar";
import type {
  SearchFieldConfig,
  SearchFieldNames,
  SearchFieldOption,
  SearchFieldOptionsSource,
  SearchFormProps,
  SearchFormValues,
} from "@/components/cms/search-form";

import type { DateLike } from "@/lib/date";
import type { DataPrimitive, DataRecord, DataValue } from "@/lib/utils";

export type ProTableParamValue =
  | DataPrimitive
  | DateLike
  | SortingState
  | ReadonlyArray<DataPrimitive | DateLike>;

export interface ProTableRequestParams {
  [key: string]: ProTableParamValue;
}

export type ProTableError = Error | DataValue;

export type ProTableRefetchResult = void | DataValue | object;

export type ProTableDensity = "compact" | "default" | "comfortable";

export type ProTableAlign = "left" | "center" | "right";

export type ProTableTool = "refresh" | "density" | "column" | "searchToggle";

export type ProTableBadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "link";

export interface ProTableEnumOption extends SearchFieldOption {
  badgeVariant?: ProTableBadgeVariant;
}

export type ProTableEnumSource =
  | ReadonlyArray<ProTableEnumOption>
  | (() => Promise<ReadonlyArray<ProTableEnumOption>>);

type MakeColumnSearchOptionsOptional<T> = T extends { type: "select" | "combobox" }
  ? Omit<T, "name" | "label" | "options"> & {
      key?: string;
      label?: string;
      options?: SearchFieldOptionsSource;
    }
  : Omit<T, "name" | "label"> & {
      key?: string;
      label?: string;
    };

export type ProTableColumnSearchConfig<TValues extends SearchFormValues = SearchFormValues> =
  MakeColumnSearchOptionsOptional<SearchFieldConfig<TValues>>;

export interface ProTableRowActionsMeta<TData = unknown> {
  items: (row: TData) => ReadonlyArray<RowActionItem<TData>>;
  overflowStrategy?: RowActionOverflowStrategy;
  showCount?: number;
  minVisible?: number;
  pinnedKeys?: ReadonlyArray<string> | ((row: TData) => ReadonlyArray<string>);
  overflowKeys?: ReadonlyArray<string> | ((row: TData) => ReadonlyArray<string>);
  minContainerWidth?: number;
  buttonProps?: RowActionButtonProps;
  moreButtonProps?: RowActionMoreButtonProps;
}

export interface ProTableColumnMeta<
  TData = unknown,
  TValue = unknown,
  TParams extends SearchFormValues = SearchFormValues,
> {
  /** Human-readable column title used in column settings and derived search labels. */
  title?: string;
  /** Horizontal cell alignment (also used as fallback for `headerAlign` when `headerAlign` is omitted). */
  align?: ProTableAlign;
  /** Independent horizontal header alignment (falls back to `ProTable.headerAlign`, `ProTableProvider.headerAlign`, then resolved `cellAlign`). */
  headerAlign?: ProTableAlign;
  /** Truncates cell content with ellipsis and shows full content in a tooltip on hover/focus. */
  ellipsis?: boolean;
  /** Enables direct click-to-copy on the cell value with hover underline and tooltip feedback. */
  copyable?: boolean;
  /** Static or async option dictionary used to format cell values and populate derived search controls. */
  valueEnum?: ProTableEnumSource;
  /** Custom property mapping for `valueEnum` items. */
  fieldNames?: SearchFieldNames;
  /** Renders `valueEnum` formatted cells inside a Jolio `Badge` using `badgeVariant`. */
  renderAsBadge?: boolean;
  /** Hides the column from the rendered table (useful for search-only virtual columns). */
  hideInTable?: boolean;
  /** Excludes the column from the Column Settings popover (e.g. an actions column). */
  hideInSetting?: boolean;
  /** Column-level search field schema integrated with `SearchForm`. */
  search?: ProTableColumnSearchConfig<TParams>;
  /** Declarative collapsible row actions rendered via `RowActionBar`. */
  rowActions?: ProTableRowActionsMeta<TData>;
  /** Preserves generic type inference across typed column metadata. */
  _columnTypes?: {
    row?: TData;
    value?: TValue;
  };
}

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> extends ProTableColumnMeta<TData, TValue> {}
}

export interface ProTablePaginationState {
  /** 1-based current page index. */
  page: number;
  /** Number of rows per page. */
  pageSize: number;
  /** Total row count across all pages. */
  total: number;
}

export interface ProTableColumnSettingsState {
  columnVisibility: VisibilityState;
  columnOrder: ColumnOrderState;
  columnPinning: ColumnPinningState;
  density?: ProTableDensity;
}

export interface ProTableLabels {
  refresh: string;
  density: string;
  densityCompact: string;
  densityDefault: string;
  densityComfortable: string;
  columnSetting: string;
  columnSettingTitle: string;
  selectAllColumns: string;
  resetColumns: string;
  pinLeft: string;
  pinRight: string;
  unpin: string;
  moveUp: string;
  moveDown: string;
  showSearch: string;
  hideSearch: string;
  selectedCount: (count: number) => string;
  clearSelection: string;
  emptyTitle: string;
  emptyDescription: string;
  resetFilters: string;
  errorTitle: string;
  errorDescription: string;
  retry: string;
  loadingText: string;
  copyHint: string;
  copySuccess: string;
  copyLabel: string;
  rowsPerPage: string;
  pageSummary: (
    page: number,
    pageCount: number,
    total: number,
    start: number,
    end: number,
  ) => string;
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
  expandRow: string;
  collapseRow: string;
}

export interface ProTableToolIcons {
  refresh?: React.ReactNode;
  density?: React.ReactNode;
  column?: React.ReactNode;
  searchToggle?: (visible: boolean) => React.ReactNode;
}

export interface ProTableColumnSettingStoreLike {
  get: (key: string) => Partial<ProTableColumnSettingsState> | null;
  set: (key: string, settings: ProTableColumnSettingsState) => void;
  remove?: (key: string) => void;
}

export interface ProTableConfig {
  density?: ProTableDensity;
  align?: ProTableAlign;
  headerAlign?: ProTableAlign;
  pageSizeOptions?: number[];
  toolIcons?: ProTableToolIcons;
  labels?: Partial<ProTableLabels>;
  columnSettingStore?: ProTableColumnSettingStoreLike;
}

export interface ProTableContextValue {
  config: ProTableConfig;
}

export interface ProTableSelectionContext<TData> {
  selectedRows: TData[];
  selectedRowIds: string[];
  clearSelection: () => void;
}

export interface ProTableSearchOptions<
  TParams extends SearchFormValues = SearchFormValues,
  TData = DataRecord,
> extends Omit<SearchFormProps<TParams>, "fields" | "className"> {
  /** Additional or override search fields merged with column-derived `meta.search` fields. */
  fields?: ReadonlyArray<SearchFieldConfig<TParams>>;
  /** Disables the search form entirely. */
  hidden?: boolean;
  /** Initial visibility of the search form when `searchToggle` tool is enabled (defaults to `true`). */
  defaultVisible?: boolean;
  /** Custom client-side row predicate used when `manualFiltering` is `false`. */
  clientFilterFn?: (row: TData, searchValues: Partial<TParams>) => boolean;
  /** Additional class names applied to the `SearchForm` container. */
  className?: string;
}

export interface ProTableProps<TData, TParams extends SearchFormValues = SearchFormValues> {
  /** TanStack Table column definitions (optionally enriched via `meta`). */
  columns: ColumnDef<TData>[];
  /** Table rows for the current page (server mode) or full dataset (client mode). */
  data: TData[];
  /** Loading flag or array of async loading flags combined with logical OR. */
  loading?: boolean | boolean[];
  /** Optional loading text shown in the table loading overlay. */
  loadingText?: React.ReactNode;
  /** Error state rendered inside the table area when defined. */
  error?: ProTableError;
  /** Stable row identity resolver (used for selection, expansion, and React keys). */
  getRowId?: (originalRow: TData, index: number, parent?: Row<TData>) => string;
  /**
   * Primary table heading rendered in the toolbar left region.
   * Best practice: display either `title` OR `actions` on the left rather than crowding both together.
   */
  title?: React.ReactNode;
  /** Optional subtitle rendered beneath the table title. */
  description?: React.ReactNode;
  /**
   * Primary action buttons rendered in the toolbar left region.
   * Best practice: prefer rendering `actions` without a `title` for compact CRUD toolbars, or use `title` alone for read/analytics views.
   */
  actions?: React.ReactNode;
  /** Default horizontal cell alignment across columns (overridden by `column.meta.align`). */
  align?: ProTableAlign;
  /** Default horizontal header alignment across columns (overridden by `column.meta.headerAlign`; falls back to each column's resolved `cellAlign`). */
  headerAlign?: ProTableAlign;
  /** Replaces the built-in right-hand tools with custom JSX or a render callback. */
  toolbar?: React.ReactNode | ((table: TanStackTable<TData>) => React.ReactNode);
  /** Built-in toolbar controls to render (`false` hides all built-in tools). */
  tools?: ProTableTool[] | false;
  /** Overrides for built-in toolbar icons (higher priority than `ProTableProvider`). */
  toolIcons?: ProTableToolIcons;
  /** Callback invoked when the user clicks the refresh tool or error retry button. */
  onRefresh?: () => void;
  /** Search form integration config (`false` disables search completely). */
  search?: ProTableSearchOptions<TParams, TData> | false;
  /** Controlled pagination state or `false` to disable pagination. */
  pagination?: ProTablePaginationState | false;
  /** Initial page size when pagination is uncontrolled (defaults to `10`). */
  defaultPageSize?: number;
  /** Selectable rows-per-page options in the pagination footer. */
  pageSizeOptions?: number[];
  /** Enables server-side pagination (auto-enabled when `onPaginationChange` is passed). */
  manualPagination?: boolean;
  /** Enables server-side sorting (auto-enabled when `onSortingChange` is passed). */
  manualSorting?: boolean;
  /** Enables server-side filtering (auto-enabled when `search.onSearch` is passed). */
  manualFiltering?: boolean;
  /** Callback fired when page or pageSize changes. */
  onPaginationChange?: (pagination: ProTablePaginationState) => void;
  /** Controlled TanStack sorting state. */
  sorting?: SortingState;
  /** Callback fired when sorting state changes. */
  onSortingChange?: (sorting: SortingState) => void;
  /** Prepends a row selection checkbox column or per-row predicate. */
  enableRowSelection?: boolean | ((row: Row<TData>) => boolean);
  /** Controlled row selection state. */
  rowSelection?: RowSelectionState;
  /** Callback fired when row selection changes. */
  onRowSelectionChange?: (
    selection: RowSelectionState,
    context: ProTableSelectionContext<TData>,
  ) => void;
  /** Batch actions rendered inside the contextual selection bar when rows are selected. */
  selectionActions?: (context: ProTableSelectionContext<TData>) => React.ReactNode;
  /** Renders expandable detail content underneath an expanded row. */
  renderSubComponent?: (props: { row: Row<TData> }) => React.ReactNode;
  /** Determines whether a given row can be expanded. */
  getRowCanExpand?: (row: Row<TData>) => boolean;
  /** Resolves child rows for tree/hierarchical tables. */
  getSubRows?: (originalRow: TData, index: number) => TData[] | undefined;
  /** Controlled table row density. */
  density?: ProTableDensity;
  /** Initial row density when uncontrolled (defaults to `"default"`). */
  defaultDensity?: ProTableDensity;
  /** Callback fired when density changes. */
  onDensityChange?: (density: ProTableDensity) => void;
  /**
   * Three-state controlled column settings:
   * - `undefined`: uncontrolled (optionally backed by `columnSettingKey` store)
   * - `null`: controlled loading state (disables column settings trigger)
   * - object: controlled visibility, order, pinning, and density
   */
  columnSettings?: Partial<ProTableColumnSettingsState> | null;
  /** Callback fired when column visibility, order, pinning, or density changes. */
  onColumnSettingsChange?: (settings: ProTableColumnSettingsState) => void;
  /** Storage key used to persist column settings in `columnSettingStore`. */
  columnSettingKey?: string | QueryKeyLike;
  /** Custom persistence store overriding `ProTableProvider` / `localStorage`. */
  columnSettingStore?: ProTableColumnSettingStoreLike;
  /** Enables sticky header and bounded vertical scrolling inside the table viewport. */
  maxHeight?: number | string;
  /** Custom empty state content when no rows are available. */
  emptyState?: React.ReactNode;
  /** Custom error state node or renderer receiving `(error, retry)`. */
  errorState?: React.ReactNode | ((error: ProTableError, retry?: () => void) => React.ReactNode);
  /** Per-instance copy/i18n label overrides. */
  labels?: Partial<ProTableLabels>;
  /** Additional classes applied to the outer `ProTable` wrapper. */
  className?: string;
  /** Optional inline styles applied to the outer `ProTable` wrapper. */
  style?: React.CSSProperties;
}

export interface ProTableQueryResult<TItem> {
  list: TItem[];
  total: number;
  page?: number;
  pageSize?: number;
}

export type QueryKeyLike = ReadonlyArray<DataValue | ProTableRequestParams>;

export interface UseQueryLikeResult<TData = DataValue> {
  data: TData | undefined;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => Promise<ProTableRefetchResult>;
  error: ProTableError;
}

export type UseQueryLike<TData = DataValue, TQueryFnData = TData> = (options: {
  queryKey: QueryKeyLike;
  queryFn: () => Promise<TQueryFnData>;
  enabled?: boolean;
  keepPreviousData?: boolean;
  placeholderData?:
    | TQueryFnData
    | ((previousData: TQueryFnData | undefined) => TQueryFnData | undefined);
  select?: (data: TQueryFnData) => TData;
}) => UseQueryLikeResult<TData>;

export interface SetParamsOptions {
  resetPage?: boolean;
}

export interface UseProTableQueryOptionsBase<
  TItem,
  TParams extends SearchFormValues,
  TQueryFnData,
> {
  /** Optional TanStack Query `useQuery` hook for DI caching; omit to use the built-in async runner. */
  useQuery?: UseQueryLike<ProTableQueryResult<TItem>, TQueryFnData>;
  /** Query key array used for caching and re-fetching. */
  queryKey: QueryKeyLike;
  /** Initial submitted and draft search params. */
  initialParams?: Partial<TParams>;
  /** Initial pagination settings. */
  initialPagination?: Partial<ProTablePaginationState>;
  /** Initial sorting state. */
  initialSorting?: SortingState;
  /** Enables/disables automatic fetching. */
  enabled?: boolean;
  /** Preserves previous page data while fetching next page/filter results (defaults to `true`). */
  keepPreviousData?: boolean;
  /** Transforms query parameters before passing them to `queryFn`. */
  paramsTransform?: (
    params: Partial<TParams> & { page: number; pageSize: number; sorting: SortingState },
    pagination: ProTablePaginationState,
  ) => ProTableRequestParams;
  /** Synchronizes page and pageSize when the API response specifies them (defaults to `true`). */
  syncPaginationFromResult?: boolean;
}

export interface UseProTableQueryOptionsSimple<
  TItem,
  TParams extends SearchFormValues,
> extends UseProTableQueryOptionsBase<TItem, TParams, ProTableQueryResult<TItem>> {
  queryFn: (params: ProTableRequestParams) => Promise<ProTableQueryResult<TItem>>;
  resultTransform?: undefined;
}

export interface UseProTableQueryOptionsWithTransform<
  TItem,
  TParams extends SearchFormValues,
  TQueryFnData,
> extends UseProTableQueryOptionsBase<TItem, TParams, TQueryFnData> {
  queryFn: (params: ProTableRequestParams) => Promise<TQueryFnData>;
  resultTransform: (data: TQueryFnData) => ProTableQueryResult<TItem>;
}

export type UseProTableQueryOptions<
  TItem,
  TParams extends SearchFormValues = SearchFormValues,
  TQueryFnData = ProTableQueryResult<TItem>,
> =
  | UseProTableQueryOptionsSimple<TItem, TParams>
  | UseProTableQueryOptionsWithTransform<TItem, TParams, TQueryFnData>;

export interface UseProTableQueryResult<
  TItem,
  TParams extends SearchFormValues = SearchFormValues,
> {
  data: TItem[];
  loading: boolean;
  isLoading: boolean;
  isFetching: boolean;
  error: ProTableError;
  params: Partial<TParams>;
  setParams: (
    next: Partial<TParams> | ((prev: Partial<TParams>) => Partial<TParams>),
    options?: SetParamsOptions,
  ) => void;
  pagination: ProTablePaginationState;
  setPagination: (
    next: ProTablePaginationState | ((prev: ProTablePaginationState) => ProTablePaginationState),
  ) => void;
  onPaginationChange: (next: ProTablePaginationState) => void;
  sorting: SortingState;
  setSorting: (next: SortingState | ((prev: SortingState) => SortingState)) => void;
  onSortingChange: (next: SortingState) => void;
  search: {
    values: Partial<TParams>;
    onValuesChange: (values: Partial<TParams>) => void;
    onSearch: (values: Partial<TParams>) => void;
    onReset: (values: Partial<TParams>) => void;
    loading: boolean;
  };
  refresh: () => void;
  onRefresh: () => void;
  /** Convenience bundle ready to spread onto `<ProTable {...query.tableProps} />`. */
  tableProps: {
    data: TItem[];
    loading: boolean;
    error: ProTableError;
    pagination: ProTablePaginationState;
    onPaginationChange: (next: ProTablePaginationState) => void;
    sorting: SortingState;
    onSortingChange: (next: SortingState) => void;
    onRefresh: () => void;
    manualPagination: true;
    manualSorting: true;
    manualFiltering: true;
  };
  query: {
    data: ProTableQueryResult<TItem> | undefined;
    refetch: () => Promise<ProTableRefetchResult>;
  };
}
