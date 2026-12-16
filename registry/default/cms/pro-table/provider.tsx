"use client";

import * as React from "react";
import type { ProTableConfig, ProTableContextValue, ProTableLabels } from "./types";

export const DEFAULT_PRO_TABLE_LABELS: ProTableLabels = {
  refresh: "Refresh",
  density: "Density",
  densityCompact: "Compact",
  densityDefault: "Default",
  densityComfortable: "Comfortable",
  columnSetting: "Column settings",
  columnSettingTitle: "Columns",
  selectAllColumns: "All columns",
  resetColumns: "Reset",
  pinLeft: "Pin left",
  pinRight: "Pin right",
  unpin: "Unpin",
  moveUp: "Move up",
  moveDown: "Move down",
  showSearch: "Show search",
  hideSearch: "Hide search",
  selectedCount: (count: number) => `${count} row${count === 1 ? "" : "s"} selected`,
  clearSelection: "Clear selection",
  emptyTitle: "No matching records",
  emptyDescription: "Try adjusting or clearing your search filters.",
  resetFilters: "Reset filters",
  errorTitle: "Failed to load data",
  errorDescription: "An unexpected error occurred while fetching table records.",
  retry: "Retry",
  loadingText: "Loading...",
  copyHint: "Click to copy",
  copySuccess: "Copied!",
  copyLabel: "Copy value",
  rowsPerPage: "Rows per page",
  pageSummary: (page: number, pageCount: number, total: number, start: number, end: number) =>
    total > 0
      ? `Showing ${start}-${end} of ${total} · Page ${page} of ${pageCount}`
      : `0 results · Page ${page} of ${pageCount}`,
  firstPage: "Go to first page",
  previousPage: "Go to previous page",
  nextPage: "Go to next page",
  lastPage: "Go to last page",
  expandRow: "Expand row",
  collapseRow: "Collapse row",
};

const ProTableContext = React.createContext<ProTableContextValue | undefined>(undefined);

export interface ProTableProviderProps {
  children: React.ReactNode;
  config?: ProTableConfig;
}

/**
 * Global configuration provider for `ProTable` instances (default density, labels,
 * page size options, toolbar icons, and column setting persistence store).
 */
export function ProTableProvider({
  children,
  config = {},
}: ProTableProviderProps): React.JSX.Element {
  const value = React.useMemo<ProTableContextValue>(() => ({ config }), [config]);

  return <ProTableContext.Provider value={value}>{children}</ProTableContext.Provider>;
}

export function useProTableConfig(): ProTableConfig {
  const ctx = React.useContext(ProTableContext);

  return ctx?.config ?? {};
}
