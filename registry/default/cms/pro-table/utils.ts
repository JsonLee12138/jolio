"use client";

import * as React from "react";
import type { Column, ColumnDef } from "@tanstack/react-table";
import type {
  SearchFieldConfig,
  SearchFieldNames,
  SearchFieldOptionsSource,
  SearchFormValues,
} from "@/components/cms/search-form";
import { dayjs } from "@/lib/date";
import {
  isBoolean,
  isFunction,
  isNumber,
  isString,
  type DataRecord,
  type DataValue,
} from "@/lib/utils";
import type {
  ProTableAlign,
  ProTableBadgeVariant,
  ProTableEnumOption,
  ProTableEnumSource,
} from "./types";

type ProTableFilterValue = SearchFormValues[string] | DataValue;

export function mergeLoading(loading?: boolean | boolean[]): boolean {
  if (Array.isArray(loading)) {
    return loading.some(Boolean);
  }

  return Boolean(loading);
}

export function getColumnId<TData>(column: ColumnDef<TData>, index: number): string {
  if (column.id) {
    return column.id;
  }

  if ("accessorKey" in column && isString(column.accessorKey)) {
    return column.accessorKey;
  }

  return `col-${index}`;
}

export function getColumnTitle<TData>(column: ColumnDef<TData>, fallbackId: string): string {
  if (column.meta?.title) {
    return column.meta.title;
  }

  if (isString(column.header) && column.header.trim().length > 0) {
    return column.header;
  }

  return fallbackId;
}

export function getAlignClassName(align?: ProTableAlign): string {
  if (align === "center") return "text-center";

  if (align === "right") return "text-right";

  return "text-left";
}

function toScalarString(val: ProTableFilterValue): string {
  if (isString(val)) return val;

  if (isNumber(val) || isBoolean(val)) return String(val);

  return "";
}

const VALID_BADGE_VARIANTS = new Set<string>([
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
]);

function isBadgeVariant(val: DataValue): val is ProTableBadgeVariant {
  return isString(val) && VALID_BADGE_VARIANTS.has(val);
}

function normalizeEnumOptions(
  raw: ReadonlyArray<ProTableEnumOption>,
  fieldNames?: SearchFieldNames,
): ProTableEnumOption[] {
  const labelKey = fieldNames?.label ?? "label";
  const valueKey = fieldNames?.value ?? "value";
  const disabledKey = fieldNames?.disabled ?? "disabled";

  return raw.map((item) => {
    const rawVariant = item.badgeVariant;
    const badgeVariant = isBadgeVariant(rawVariant) ? rawVariant : undefined;

    return {
      ...item,
      label: toScalarString(item[labelKey] ?? item.label),
      value: toScalarString(item[valueKey] ?? item.value),
      disabled: Boolean(item[disabledKey] ?? item.disabled),
      ...(badgeVariant ? { badgeVariant } : undefined),
    };
  });
}

function isEnumAsyncLoader(
  val: SearchFieldOptionsSource | ProTableEnumSource | undefined,
): val is () => Promise<ReadonlyArray<ProTableEnumOption>> {
  return typeof val === "function";
}

export function useColumnEnumMap<TData>(
  columns: ReadonlyArray<ColumnDef<TData>>,
): Map<string, ProTableEnumOption[]> {
  const [asyncCache, setAsyncCache] = React.useState<
    Map<ProTableEnumSource, ReadonlyArray<ProTableEnumOption>>
  >(() => new Map());

  const asyncSources = React.useMemo(() => {
    const sources: Array<() => Promise<ReadonlyArray<ProTableEnumOption>>> = [];

    for (const col of columns) {
      const valueEnum = col.meta?.valueEnum;

      if (isFunction(valueEnum) && !asyncCache.has(valueEnum)) {
        sources.push(valueEnum);
      }

      const searchOpts =
        col.meta?.search && "options" in col.meta.search ? col.meta.search.options : undefined;

      if (isEnumAsyncLoader(searchOpts) && !asyncCache.has(searchOpts)) {
        sources.push(searchOpts);
      }
    }

    return sources;
  }, [asyncCache, columns]);

  React.useEffect(() => {
    if (asyncSources.length === 0) return;
    let cancelled = false;

    for (const source of asyncSources) {
      Promise.resolve(source())
        .then((items) => {
          if (cancelled) return;
          setAsyncCache((prev) => {
            if (prev.has(source)) return prev;
            const next = new Map(prev);
            next.set(source, Array.isArray(items) ? items : []);

            return next;
          });
        })
        .catch(() => {
          if (cancelled) return;
          setAsyncCache((prev) => {
            if (prev.has(source)) return prev;
            const next = new Map(prev);
            next.set(source, []);

            return next;
          });
        });
    }

    return () => {
      cancelled = true;
    };
  }, [asyncSources]);

  return React.useMemo(() => {
    const map = new Map<string, ProTableEnumOption[]>();
    columns.forEach((col, index) => {
      const colId = getColumnId(col, index);
      const valueEnum = col.meta?.valueEnum;

      if (!valueEnum) return;
      const raw = isFunction(valueEnum) ? (asyncCache.get(valueEnum) ?? []) : valueEnum;
      map.set(colId, normalizeEnumOptions(raw, col.meta?.fieldNames));
    });

    return map;
  }, [asyncCache, columns]);
}

export function deriveSearchFields<TData, TParams extends SearchFormValues = SearchFormValues>(
  columns: ReadonlyArray<ColumnDef<TData>>,
  extraFields: ReadonlyArray<SearchFieldConfig<TParams>> | undefined,
  enumMap: Map<string, ProTableEnumOption[]>,
): SearchFieldConfig<TParams>[] {
  const merged = new Map<string, SearchFieldConfig<TParams>>();

  columns.forEach((col, index) => {
    const searchMeta = col.meta?.search;

    if (!searchMeta) return;

    const colId = getColumnId(col, index);
    // SAFETY: Derived column search keys correspond to fields on `TParams`.
    const name = (searchMeta.key ?? colId) as Extract<keyof TParams, string>;
    const label = searchMeta.label ?? getColumnTitle(col, colId);

    const colEnum =
      enumMap.get(colId) ?? (Array.isArray(col.meta?.valueEnum) ? col.meta.valueEnum : []);

    const { key: _key, label: _label, ...restSearch } = searchMeta;
    void _key;
    void _label;

    if (searchMeta.type === "select" || searchMeta.type === "combobox") {
      const resolvedOptions = searchMeta.options ?? colEnum;

      // SAFETY: Select/combobox branch builds a `SearchFieldConfig<TParams>` matching `searchMeta.type`.
      const fieldConfig = {
        ...restSearch,
        name,
        label,
        fieldNames:
          "fieldNames" in searchMeta && searchMeta.fieldNames
            ? searchMeta.fieldNames
            : col.meta?.fieldNames,
        options: resolvedOptions,
      } as SearchFieldConfig<TParams>;

      merged.set(name, fieldConfig);

      return;
    }

    if (searchMeta.type === "custom" && !searchMeta.options && colEnum.length > 0) {
      // SAFETY: Custom field branch enriches options with normalized column enum values.
      const fieldConfig = {
        ...restSearch,
        name,
        label,
        fieldNames: searchMeta.fieldNames ?? col.meta?.fieldNames,
        options: colEnum,
      } as SearchFieldConfig<TParams>;

      merged.set(name, fieldConfig);

      return;
    }

    // SAFETY: Remaining `searchMeta` variants produce matching `SearchFieldConfig<TParams>` entries.
    const fallbackConfig = {
      ...restSearch,
      name,
      label,
    } as SearchFieldConfig<TParams>;

    merged.set(name, fallbackConfig);
  });

  if (extraFields) {
    for (const extra of extraFields) {
      merged.set(extra.name, extra);
    }
  }

  return [...merged.entries()]
    .map(([key, field], idx) => ({ key, field, idx }))
    .sort((a, b) => {
      const orderA = a.field.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.field.order ?? Number.MAX_SAFE_INTEGER;

      if (orderA !== orderB) return orderA - orderB;

      return a.idx - b.idx;
    })
    .map(({ field }) => field);
}

export function isEmptyFilterValue(value: ProTableFilterValue): boolean {
  if (value === undefined || value === null || value === "") return true;

  if (Array.isArray(value)) {
    return value.length === 0 || value.every((item) => isEmptyFilterValue(item));
  }

  return false;
}

function rowContainsKeyword(rowRecord: DataRecord, needle: string): boolean {
  for (const val of Object.values(rowRecord)) {
    if (isString(val) && val.toLowerCase().includes(needle)) {
      return true;
    }

    if (isNumber(val) && String(val).toLowerCase().includes(needle)) {
      return true;
    }

    if (
      Array.isArray(val) &&
      val.some((item) => isString(item) && item.toLowerCase().includes(needle))
    ) {
      return true;
    }
  }

  return false;
}

function toDayjsInput(val: ProTableFilterValue): string | number | Date | undefined {
  if (isString(val) || isNumber(val) || val instanceof Date) {
    return val;
  }

  if (dayjs.isDayjs(val)) {
    return val.toDate();
  }

  return undefined;
}

function toTimestamp(val: ProTableFilterValue): number | null {
  if (val === undefined || val === null || val === "") return null;
  const input = toDayjsInput(val);

  if (input === undefined) return null;
  const d = dayjs(input);

  return d.isValid() ? d.valueOf() : null;
}

export function matchesClientSearchValues<
  TData,
  TParams extends SearchFormValues = SearchFormValues,
>(
  row: TData,
  searchValues: Partial<TParams>,
  fields: ReadonlyArray<SearchFieldConfig<TParams>>,
): boolean {
  // SAFETY: Row entities are plain record objects indexed dynamically by column/search keys.
  const rowRecord = row as DataRecord;
  const fieldByName = new Map<string, SearchFieldConfig<TParams>>();

  for (const field of fields) {
    fieldByName.set(field.name, field);
  }

  for (const [key, filterVal] of Object.entries(searchValues)) {
    if (isEmptyFilterValue(filterVal)) continue;

    const field = fieldByName.get(key);
    const hasDirectKey = Object.prototype.hasOwnProperty.call(rowRecord, key);
    const rowVal = rowRecord[key];

    if (!field || field.type === "input") {
      const needle = toScalarString(filterVal).trim().toLowerCase();

      if (!needle) continue;

      if (!hasDirectKey) {
        if (!rowContainsKeyword(rowRecord, needle)) return false;
        continue;
      }

      const haystack = Array.isArray(rowVal)
        ? rowVal.map(toScalarString).join(" ").toLowerCase()
        : toScalarString(rowVal).toLowerCase();

      if (!haystack.includes(needle)) return false;
      continue;
    }

    switch (field.type) {
      case "select": {
        if (toScalarString(rowVal) !== toScalarString(filterVal)) return false;
        break;
      }

      case "combobox": {
        if (Array.isArray(filterVal)) {
          const targets = filterVal.map(toScalarString).filter(Boolean);

          if (targets.length === 0) break;

          if (Array.isArray(rowVal)) {
            const rowSet = new Set(rowVal.map(toScalarString));

            if (!targets.some((t) => rowSet.has(t))) return false;
          } else if (!targets.includes(toScalarString(rowVal))) {
            return false;
          }
        } else if (toScalarString(rowVal) !== toScalarString(filterVal)) {
          return false;
        }

        break;
      }

      case "number": {
        if (Number(rowVal) !== Number(filterVal)) return false;
        break;
      }

      case "number-range": {
        if (!Array.isArray(filterVal)) break;
        const num = Number(rowVal);

        if (Number.isNaN(num)) return false;

        const min =
          filterVal[0] !== undefined && filterVal[0] !== null ? Number(filterVal[0]) : undefined;

        const max =
          filterVal[1] !== undefined && filterVal[1] !== null ? Number(filterVal[1]) : undefined;

        if (min !== undefined && !Number.isNaN(min) && num < min) return false;

        if (max !== undefined && !Number.isNaN(max) && num > max) return false;
        break;
      }

      case "switch": {
        if (filterVal === true && Boolean(rowVal) !== true) return false;
        break;
      }

      case "date":
      case "datetime": {
        const rowInput = toDayjsInput(rowVal);
        const filterInput = toDayjsInput(filterVal);

        if (rowInput === undefined || filterInput === undefined) return false;
        const rowDay = dayjs(rowInput);
        const targetDay = dayjs(filterInput);

        if (!rowDay.isValid() || !targetDay.isValid()) return false;
        const unit = field.type === "date" ? "day" : "minute";

        if (!rowDay.isSame(targetDay, unit)) return false;
        break;
      }

      case "date-range":
      case "datetime-range": {
        if (!Array.isArray(filterVal)) break;
        const rowTs = toTimestamp(rowVal);

        if (rowTs === null) return false;
        const startRaw = toDayjsInput(filterVal[0]);
        const endRaw = toDayjsInput(filterVal[1]);

        if (startRaw !== undefined) {
          const startDay = dayjs(startRaw);

          if (startDay.isValid()) {
            const bound =
              field.type === "date-range" ? startDay.startOf("day").valueOf() : startDay.valueOf();

            if (rowTs < bound) return false;
          }
        }

        if (endRaw !== undefined) {
          const endDay = dayjs(endRaw);

          if (endDay.isValid()) {
            const bound =
              field.type === "date-range" ? endDay.endOf("day").valueOf() : endDay.valueOf();

            if (rowTs > bound) return false;
          }
        }

        break;
      }

      case "custom": {
        if (hasDirectKey) {
          if (Array.isArray(filterVal)) {
            const targets = filterVal.map(toScalarString);

            if (!targets.includes(toScalarString(rowVal))) return false;
          } else if (toScalarString(rowVal) !== toScalarString(filterVal)) {
            return false;
          }
        }

        break;
      }
    }
  }

  return true;
}

export function getPinnedCellStyle<TData>(
  column: Column<TData, unknown>,
  isHeader = false,
): React.CSSProperties {
  const pinned = column.getIsPinned();

  if (!pinned) {
    return {};
  }

  return {
    position: "sticky",
    left: pinned === "left" ? `${column.getStart("left")}px` : undefined,
    right: pinned === "right" ? `${column.getAfter("right")}px` : undefined,
    zIndex: isHeader ? 30 : 10,
  };
}

export function getPinnedCellClassName<TData>(
  column: Column<TData, unknown>,
  options: {
    isHeader?: boolean;
    canScrollLeft?: boolean;
    canScrollRight?: boolean;
  } = {},
): string {
  const { canScrollLeft = false, canScrollRight = false } = options;
  const pinned = column.getIsPinned();

  if (!pinned) return "";

  const isLastLeft = pinned === "left" && column.getIsLastColumn("left");
  const isFirstRight = pinned === "right" && column.getIsFirstColumn("right");

  const surfaceClass =
    "bg-card group-hover/table-row:bg-[color-mix(in_oklch,var(--card),var(--muted)_50%)] group-data-[state=selected]/table-row:bg-muted";

  let edgeClass = "";

  if (isLastLeft) {
    edgeClass = canScrollLeft
      ? "shadow-[inset_-1px_0_0_var(--border),8px_0_16px_-10px_rgba(0,0,0,0.14)] dark:shadow-[inset_-1px_0_0_var(--border),8px_0_16px_-10px_rgba(0,0,0,0.45)]"
      : "shadow-[inset_-1px_0_0_var(--border)]";
  } else if (isFirstRight) {
    edgeClass = canScrollRight
      ? "shadow-[inset_1px_0_0_var(--border),-8px_0_16px_-10px_rgba(0,0,0,0.14)] dark:shadow-[inset_1px_0_0_var(--border),-8px_0_16px_-10px_rgba(0,0,0,0.45)]"
      : "shadow-[inset_1px_0_0_var(--border)]";
  }

  return [surfaceClass, edgeClass].filter(Boolean).join(" ");
}
