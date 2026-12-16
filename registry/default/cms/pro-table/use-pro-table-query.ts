"use client";

import * as React from "react";
import type { SortingState } from "@tanstack/react-table";
import type { SearchFormValues } from "@/components/cms/search-form";
import { isDataRecord, isFunction, isString } from "@/lib/utils";
import type {
  ProTableError,
  ProTablePaginationState,
  ProTableQueryResult,
  ProTableRequestParams,
  QueryKeyLike,
  SetParamsOptions,
  UseProTableQueryOptions,
  UseProTableQueryOptionsBase,
  UseProTableQueryResult,
  UseQueryLikeResult,
} from "./types";

function normalizeCaughtError(cause: unknown): ProTableError {
  if (cause instanceof Error || isDataRecord(cause) || isString(cause)) {
    return cause;
  }

  return String(cause);
}

const DEFAULT_PAGINATION: ProTablePaginationState = {
  page: 1,
  pageSize: 10,
  total: 0,
};

function serializeQueryKey(queryKey: QueryKeyLike): string {
  try {
    return JSON.stringify(queryKey);
  } catch {
    return "__unserializable_query_key__";
  }
}

function useStandaloneQuery<TData, TQueryFnData>({
  queryKey,
  queryFn,
  enabled = true,
  keepPreviousData = true,
  select,
}: {
  queryKey: QueryKeyLike;
  queryFn: () => Promise<TQueryFnData>;
  enabled?: boolean;
  keepPreviousData?: boolean;
  placeholderData?:
    | TQueryFnData
    | ((previousData: TQueryFnData | undefined) => TQueryFnData | undefined);
  select?: (data: TQueryFnData) => TData;
}): UseQueryLikeResult<TData> {
  const [data, setData] = React.useState<TData | undefined>(undefined);
  const [isLoading, setIsLoading] = React.useState<boolean>(enabled);
  const [isFetching, setIsFetching] = React.useState<boolean>(enabled);
  const [error, setError] = React.useState<ProTableError>(undefined);
  const [refreshTick, setRefreshTick] = React.useState(0);

  const requestSeqRef = React.useRef(0);
  const queryFnRef = React.useRef(queryFn);
  const selectRef = React.useRef(select);
  queryFnRef.current = queryFn;
  selectRef.current = select;

  const serializedKey = serializeQueryKey(queryKey);

  const execute = React.useCallback(async () => {
    const seq = requestSeqRef.current + 1;
    requestSeqRef.current = seq;
    setIsFetching(true);
    setError(undefined);

    if (!keepPreviousData) {
      setData(undefined);
    }

    try {
      const raw = await queryFnRef.current();

      if (requestSeqRef.current !== seq) return;

      interface QueryResultSlot {
        value: TQueryFnData | TData;
      }

      const resultSlot: QueryResultSlot = { value: raw };
      // SAFETY: `selectRef.current` transforms `TQueryFnData` to `TData`; when omitted, callers align `TQueryFnData = TData`.
      const mapped = selectRef.current ? selectRef.current(raw) : (resultSlot.value as TData);
      setData(mapped);
    } catch (cause) {
      if (requestSeqRef.current !== seq) return;
      setError(normalizeCaughtError(cause));
    } finally {
      if (requestSeqRef.current === seq) {
        setIsLoading(false);
        setIsFetching(false);
      }
    }
  }, [keepPreviousData]);

  React.useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      setIsFetching(false);

      return;
    }

    void execute();
  }, [enabled, execute, serializedKey, refreshTick]);

  const refetch = React.useCallback(async () => {
    if (!enabled) return;
    setRefreshTick((tick) => tick + 1);
  }, [enabled]);

  return {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  };
}

/**
 * Data orchestration hook for `ProTable`.
 * Supports injecting an external TanStack Query `useQuery` hook (recommended for caching)
 * or running standalone with built-in stale-response protection when `useQuery` is omitted.
 * Note: whether `useQuery` is provided or omitted must remain consistent across renders.
 */
export function useProTableQuery<
  TItem,
  TParams extends SearchFormValues = SearchFormValues,
  TQueryFnData = ProTableQueryResult<TItem>,
>(
  options: UseProTableQueryOptions<TItem, TParams, TQueryFnData>,
): UseProTableQueryResult<TItem, TParams> {
  // SAFETY: Union of `UseProTableQueryOptionsSimple` and `UseProTableQueryOptionsWithTransform` shares runtime option shape.
  const {
    useQuery,
    queryKey,
    queryFn,
    initialParams,
    initialPagination,
    initialSorting = [],
    enabled = true,
    keepPreviousData = true,
    paramsTransform,
    resultTransform,
    syncPaginationFromResult = true,
  } = options as UseProTableQueryOptionsBase<TItem, TParams, TQueryFnData> & {
    queryFn: (params: ProTableRequestParams) => Promise<TQueryFnData>;
    resultTransform?: ((data: TQueryFnData) => ProTableQueryResult<TItem>) | undefined;
  };

  const [params, setParamsState] = React.useState<Partial<TParams>>(() => initialParams ?? {});

  const [searchValues, setSearchValues] = React.useState<Partial<TParams>>(
    () => initialParams ?? {},
  );

  const [pagination, setPaginationState] = React.useState<ProTablePaginationState>(() => ({
    ...DEFAULT_PAGINATION,
    ...initialPagination,
  }));

  const [sorting, setSortingState] = React.useState<SortingState>(() => initialSorting);

  const latestParamsRef = React.useRef(params);
  latestParamsRef.current = params;

  const requestParams = React.useMemo<ProTableRequestParams>(() => {
    // SAFETY: Spread search `params` values conform to `SearchFormValues` within `ProTableRequestParams`.
    const base = {
      ...params,
      page: pagination.page,
      pageSize: pagination.pageSize,
      sorting,
    } as Partial<TParams> & { page: number; pageSize: number; sorting: SortingState };

    // SAFETY: `base` contains `page`, `pageSize`, `sorting`, and `SearchFormValues` entries matching `ProTableRequestParams`.
    return paramsTransform ? paramsTransform(base, pagination) : (base as ProTableRequestParams);
  }, [pagination, params, paramsTransform, sorting]);

  const finalQueryKey = React.useMemo<QueryKeyLike>(
    () => [...queryKey, requestParams],
    [queryKey, requestParams],
  );

  const useQueryHook = useQuery ?? useStandaloneQuery;

  const query = useQueryHook({
    queryKey: finalQueryKey,
    queryFn: () => queryFn(requestParams),
    enabled,
    keepPreviousData,
    placeholderData: keepPreviousData
      ? (previousData: TQueryFnData | undefined) => previousData
      : undefined,
    select: resultTransform,
  });

  const result = query.data;
  const data = result?.list ?? [];
  const total = result?.total ?? pagination.total;

  const resolvedPagination = React.useMemo<ProTablePaginationState>(
    () => ({ ...pagination, total }),
    [pagination, total],
  );

  const lastSyncedResultRef = React.useRef<ProTableQueryResult<TItem> | undefined>(undefined);

  React.useEffect(() => {
    if (!syncPaginationFromResult || !result) return;

    if (lastSyncedResultRef.current === result) return;
    lastSyncedResultRef.current = result;

    const nextPage = result.page;
    const nextPageSize = result.pageSize;

    if (nextPage === undefined && nextPageSize === undefined) {
      return;
    }

    setPaginationState((prev) => {
      const resolvedPage = nextPage ?? prev.page;
      const resolvedPageSize = nextPageSize ?? prev.pageSize;

      if (prev.page === resolvedPage && prev.pageSize === resolvedPageSize) {
        return prev;
      }

      return {
        ...prev,
        page: resolvedPage,
        pageSize: resolvedPageSize,
      };
    });
  }, [result, syncPaginationFromResult]);

  const setPagination = React.useCallback(
    (
      next: ProTablePaginationState | ((prev: ProTablePaginationState) => ProTablePaginationState),
    ) => {
      setPaginationState((prev) => (isFunction(next) ? next(prev) : next));
    },
    [],
  );

  const onPaginationChange = React.useCallback((next: ProTablePaginationState) => {
    setPaginationState(next);
  }, []);

  const setSorting = React.useCallback(
    (next: SortingState | ((prev: SortingState) => SortingState)) => {
      setSortingState((prev) => (isFunction(next) ? next(prev) : next));
      setPaginationState((prev) => (prev.page === 1 ? prev : { ...prev, page: 1 }));
    },
    [],
  );

  const onSortingChange = React.useCallback((next: SortingState) => {
    setSortingState(next);
    setPaginationState((prev) => (prev.page === 1 ? prev : { ...prev, page: 1 }));
  }, []);

  const setParams = React.useCallback(
    (
      next: Partial<TParams> | ((prev: Partial<TParams>) => Partial<TParams>),
      { resetPage = true }: SetParamsOptions = {},
    ) => {
      const nextParams = isFunction(next) ? next(latestParamsRef.current) : next;
      latestParamsRef.current = nextParams;
      setParamsState(nextParams);
      setSearchValues(nextParams);

      if (resetPage) {
        setPaginationState((prev) => (prev.page === 1 ? prev : { ...prev, page: 1 }));
      }
    },
    [],
  );

  const handleValuesChange = React.useCallback((nextValues: Partial<TParams>) => {
    setSearchValues(nextValues);
  }, []);

  const handleSearch = React.useCallback(
    (nextValues: Partial<TParams>) => {
      setParams(nextValues, { resetPage: true });
    },
    [setParams],
  );

  const handleReset = React.useCallback(
    (resetValues: Partial<TParams>) => {
      const nextParams = Object.keys(resetValues).length > 0 ? resetValues : (initialParams ?? {});

      latestParamsRef.current = nextParams;
      setParamsState(nextParams);
      setSearchValues(nextParams);
      setPaginationState({
        ...DEFAULT_PAGINATION,
        ...initialPagination,
      });
    },
    [initialPagination, initialParams],
  );

  const refresh = React.useCallback(() => {
    void query.refetch();
  }, [query]);

  const loading = query.isFetching || query.isLoading;

  return {
    data,
    loading,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error,
    params,
    setParams,
    pagination: resolvedPagination,
    setPagination,
    onPaginationChange,
    sorting,
    setSorting,
    onSortingChange,
    search: {
      values: searchValues,
      onValuesChange: handleValuesChange,
      onSearch: handleSearch,
      onReset: handleReset,
      loading,
    },
    refresh,
    onRefresh: refresh,
    tableProps: {
      data,
      loading,
      error: query.error,
      pagination: resolvedPagination,
      onPaginationChange,
      sorting,
      onSortingChange,
      onRefresh: refresh,
      manualPagination: true,
      manualSorting: true,
      manualFiltering: true,
    },
    query: {
      data: query.data,
      refetch: query.refetch,
    },
  };
}
