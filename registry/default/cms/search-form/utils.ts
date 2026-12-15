import type {
  SearchFieldConfig,
  SearchFieldNames,
  SearchFieldOption,
  SearchFormBreakPoint,
  SearchFormColumns,
  SearchFormResponsive,
  SearchFormValues,
} from "./types";

export const DEFAULT_COLUMNS: Record<SearchFormBreakPoint, number> = {
  xs: 1,
  sm: 2,
  md: 2,
  lg: 3,
  xl: 4,
};

const BREAKPOINT_FALLBACK_ORDER: SearchFormBreakPoint[] = ["xl", "lg", "md", "sm", "xs"];
const GRID_HORIZONTAL_PADDING = 32; // SearchForm p-4 (16px * 2)
const GRID_GAP_PX = 16; // SearchForm grid gap-4 (16px)
const COLLAPSIBLE_ACTIONS_MIN_WIDTH_WITH_RESET = 304;
const COLLAPSIBLE_ACTIONS_MIN_WIDTH_NO_RESET = 216;
const STATIC_ACTIONS_MIN_WIDTH_WITH_RESET = 184;
const STATIC_ACTIONS_MIN_WIDTH_NO_RESET = 100;

export interface ItemLayoutSpec {
  span?: number;
  offset?: number;
  xs?: SearchFormResponsive;
  sm?: SearchFormResponsive;
  md?: SearchFormResponsive;
  lg?: SearchFormResponsive;
  xl?: SearchFormResponsive;
  active: boolean;
}

export function getBreakPointFromWidth(width: number): SearchFormBreakPoint {
  if (width < 640) return "xs";
  if (width < 768) return "sm";
  if (width < 960) return "md";
  if (width < 1320) return "lg";
  return "xl";
}

function computeRequiredActionsSpan(
  containerWidth: number,
  cols: number,
  minWidth: number,
  baseSpan: number,
): number {
  const clampedBase = Math.max(1, Math.min(cols, Math.floor(baseSpan)));
  const gridWidth = Math.max(0, containerWidth - GRID_HORIZONTAL_PADDING);
  if (gridWidth <= 0 || cols <= 1) {
    return clampedBase;
  }
  const colWidth = (gridWidth - (cols - 1) * GRID_GAP_PX) / cols;
  const needed =
    colWidth > 0 ? Math.ceil((minWidth + GRID_GAP_PX) / (colWidth + GRID_GAP_PX)) : 1;
  return Math.min(cols, Math.max(clampedBase, needed));
}

export function resolveColumnsForBreakPoint(
  columns: SearchFormColumns | undefined,
  breakPoint: SearchFormBreakPoint,
): number {
  if (typeof columns === "number") {
    return Math.max(1, Math.floor(columns));
  }
  const map = columns ?? DEFAULT_COLUMNS;
  const direct = map[breakPoint];
  if (typeof direct === "number" && direct > 0) {
    return Math.floor(direct);
  }
  const startIdx = BREAKPOINT_FALLBACK_ORDER.indexOf(breakPoint);
  for (let i = startIdx + 1; i < BREAKPOINT_FALLBACK_ORDER.length; i += 1) {
    const bp = BREAKPOINT_FALLBACK_ORDER[i];
    if (bp && typeof map[bp] === "number" && (map[bp] ?? 0) > 0) {
      return Math.floor(map[bp]!);
    }
  }
  for (const bp of BREAKPOINT_FALLBACK_ORDER) {
    if (typeof map[bp] === "number" && (map[bp] ?? 0) > 0) {
      return Math.floor(map[bp]!);
    }
  }
  return DEFAULT_COLUMNS[breakPoint];
}

export function resolveItemSpanAndOffset(
  item: Pick<ItemLayoutSpec, "span" | "offset" | "xs" | "sm" | "md" | "lg" | "xl">,
  breakPoint: SearchFormBreakPoint,
  cols: number,
): { span: number; offset: number; occupied: number } {
  const bpConfig = item[breakPoint];
  const rawSpan = bpConfig?.span ?? item.span ?? 1;
  const rawOffset = bpConfig?.offset ?? item.offset ?? 0;
  const span = Math.max(1, Math.min(cols, Math.floor(rawSpan)));
  const offset = Math.max(0, Math.min(Math.max(0, cols - span), Math.floor(rawOffset)));
  const occupied = Math.min(cols, span + offset);
  return { span, offset, occupied };
}

function findOverflowIndex(
  items: ReadonlyArray<ItemLayoutSpec>,
  breakPoint: SearchFormBreakPoint,
  cols: number,
  maxUnits: number,
  resolvedRows: number,
): number {
  let used = 0;
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    if (!item) continue;
    const { occupied } = resolveItemSpanAndOffset(item, breakPoint, cols);
    const keepFirstOnSingleRow = resolvedRows === 1 && i === 0;
    if (!keepFirstOnSingleRow && used + occupied > maxUnits) {
      return i;
    }
    used += occupied;
  }
  return -1;
}

export function computeCollapseLayout(
  items: ReadonlyArray<ItemLayoutSpec>,
  breakPoint: SearchFormBreakPoint,
  cols: number,
  containerWidth: number,
  collapsedRows: number,
  actionsSpan: number,
  collapsible: boolean,
  showReset: boolean,
): {
  cutoffIndex: number;
  showCollapse: boolean;
  hiddenActiveCount: number;
  effectiveActionsSpan: number;
  allowActionsWrap: boolean;
} {
  const staticMinWidth = showReset
    ? STATIC_ACTIONS_MIN_WIDTH_WITH_RESET
    : STATIC_ACTIONS_MIN_WIDTH_NO_RESET;
  const staticActionsSpan = computeRequiredActionsSpan(
    containerWidth,
    cols,
    staticMinWidth,
    actionsSpan,
  );
  const resolvedRows = Math.max(1, Math.floor(collapsedRows));

  if (!collapsible || items.length === 0) {
    return {
      cutoffIndex: -1,
      showCollapse: false,
      hiddenActiveCount: 0,
      effectiveActionsSpan: staticActionsSpan,
      allowActionsWrap:
        containerWidth > 0 && containerWidth - GRID_HORIZONTAL_PADDING < staticMinWidth,
    };
  }

  const staticMaxUnits = Math.max(1, resolvedRows * cols - staticActionsSpan);
  const staticOverflowIndex = findOverflowIndex(
    items,
    breakPoint,
    cols,
    staticMaxUnits,
    resolvedRows,
  );

  if (staticOverflowIndex === -1) {
    return {
      cutoffIndex: -1,
      showCollapse: false,
      hiddenActiveCount: 0,
      effectiveActionsSpan: staticActionsSpan,
      allowActionsWrap:
        containerWidth > 0 && containerWidth - GRID_HORIZONTAL_PADDING < staticMinWidth,
    };
  }

  const collapsibleMinWidth = showReset
    ? COLLAPSIBLE_ACTIONS_MIN_WIDTH_WITH_RESET
    : COLLAPSIBLE_ACTIONS_MIN_WIDTH_NO_RESET;
  const collapsibleActionsSpan = computeRequiredActionsSpan(
    containerWidth,
    cols,
    collapsibleMinWidth,
    actionsSpan,
  );
  const collapsibleMaxUnits = Math.max(1, resolvedRows * cols - collapsibleActionsSpan);
  const cutoffIndex = findOverflowIndex(
    items,
    breakPoint,
    cols,
    collapsibleMaxUnits,
    resolvedRows,
  );

  let hiddenActiveCount = 0;
  for (let i = cutoffIndex; i < items.length; i += 1) {
    if (items[i]?.active) {
      hiddenActiveCount += 1;
    }
  }

  return {
    cutoffIndex,
    showCollapse: true,
    hiddenActiveCount,
    effectiveActionsSpan: collapsibleActionsSpan,
    allowActionsWrap:
      containerWidth > 0 && containerWidth - GRID_HORIZONTAL_PADDING < collapsibleMinWidth,
  };
}

export function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.length === 0;
  if (Array.isArray(value)) {
    if (value.length === 0) return true;
    return value.every((entry) => isEmptyValue(entry));
  }
  return false;
}

export function areValuesEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, idx) => areValuesEqual(item, b[idx]));
  }
  return false;
}

export function isFieldValueActive(
  value: unknown,
  initialValue: unknown,
  fieldType?: string,
): boolean {
  if (fieldType === "switch") {
    return Boolean(value) !== Boolean(initialValue);
  }
  if (isEmptyValue(value)) {
    return false;
  }
  return !areValuesEqual(value, initialValue);
}

export function cleanSearchValues<TValues extends SearchFormValues>(
  rawValues: Partial<TValues>,
  fields: ReadonlyArray<SearchFieldConfig<TValues>>,
  options: { omitEmpty: boolean; trim: boolean },
): Partial<TValues> {
  const fieldByName = new Map<string, SearchFieldConfig<TValues>>();
  for (const field of fields) {
    fieldByName.set(field.name, field);
  }

  const next: Record<string, unknown> = {};
  for (const [key, raw] of Object.entries(rawValues)) {
    const field = fieldByName.get(key);
    let value = raw;
    const shouldTrim = field?.type === "input" ? (field.trim ?? options.trim) : options.trim;

    if (typeof value === "string" && shouldTrim) {
      value = value.trim();
    }

    if (options.omitEmpty && isEmptyValue(value)) {
      continue;
    }

    next[key] = value;
  }

  return next as Partial<TValues>;
}

export function buildInitialValues<TValues extends SearchFormValues>(
  fields: ReadonlyArray<SearchFieldConfig<TValues>>,
  defaultValues?: Partial<TValues>,
): Partial<TValues> {
  const result: Record<string, unknown> = {};
  for (const field of fields) {
    if (field.defaultValue !== undefined) {
      result[field.name] = field.defaultValue;
    }
  }
  if (defaultValues) {
    for (const [key, val] of Object.entries(defaultValues)) {
      result[key] = val;
    }
  }
  return result as Partial<TValues>;
}

export function toScalarString(val: unknown): string {
  if (typeof val === "string") return val;
  if (typeof val === "number" || typeof val === "boolean") return String(val);
  return "";
}

export function normalizeOptions(
  raw: ReadonlyArray<SearchFieldOption>,
  fieldNames?: SearchFieldNames,
): SearchFieldOption[] {
  const labelKey = fieldNames?.label ?? "label";
  const valueKey = fieldNames?.value ?? "value";
  const disabledKey = fieldNames?.disabled ?? "disabled";

  return raw.map((item) => ({
    ...item,
    label: toScalarString(item[labelKey] ?? item.label),
    value: toScalarString(item[valueKey] ?? item.value),
    disabled: Boolean(item[disabledKey] ?? item.disabled),
  }));
}
