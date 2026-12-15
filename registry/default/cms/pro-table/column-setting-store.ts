"use client";

import * as React from "react";
import type {
  ProTableColumnSettingStoreLike,
  ProTableColumnSettingsState,
  ProTableDensity,
  QueryKeyLike,
} from "./types";

const STORAGE_PREFIX = "jolio:protable:columns:";

const EMPTY_SETTINGS: ProTableColumnSettingsState = {
  columnVisibility: {},
  columnOrder: [],
  columnPinning: {},
};

function isRecordOfBooleans(val: unknown): val is Record<string, boolean> {
  if (typeof val !== "object" || val === null || Array.isArray(val)) {
    return false;
  }
  return Object.values(val).every((item) => typeof item === "boolean");
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((item) => typeof item === "string");
}

function isValidDensity(val: unknown): val is ProTableDensity {
  return val === "compact" || val === "default" || val === "comfortable";
}

function safeParseSettings(raw: string | null): Partial<ProTableColumnSettingsState> | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    const obj = parsed as Record<string, unknown>;
    const result: Partial<ProTableColumnSettingsState> = {};

    if (isRecordOfBooleans(obj.columnVisibility)) {
      result.columnVisibility = obj.columnVisibility;
    }
    if (isStringArray(obj.columnOrder)) {
      result.columnOrder = obj.columnOrder;
    }
    if (typeof obj.columnPinning === "object" && obj.columnPinning !== null) {
      const pinning = obj.columnPinning as Record<string, unknown>;
      result.columnPinning = {
        ...(isStringArray(pinning.left) ? { left: pinning.left } : undefined),
        ...(isStringArray(pinning.right) ? { right: pinning.right } : undefined),
      };
    }
    if (isValidDensity(obj.density)) {
      result.density = obj.density;
    }
    return result;
  } catch {
    return null;
  }
}

export abstract class ProTableColumnSettingStore implements ProTableColumnSettingStoreLike {
  abstract get(key: string): Partial<ProTableColumnSettingsState> | null;
  abstract set(key: string, settings: ProTableColumnSettingsState): void;
  remove?(key: string): void;
}

export class LocalStorageColumnSettingStore extends ProTableColumnSettingStore {
  private storage: Storage | null;

  constructor(storage?: Storage | null) {
    super();
    if (storage !== undefined) {
      this.storage = storage;
      return;
    }
    this.storage = typeof window === "undefined" ? null : window.localStorage;
  }

  get(key: string): Partial<ProTableColumnSettingsState> | null {
    if (!this.storage) return null;
    try {
      return safeParseSettings(this.storage.getItem(key));
    } catch {
      return null;
    }
  }

  set(key: string, settings: ProTableColumnSettingsState): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(key, JSON.stringify(settings));
    } catch {
      // Ignore storage quota or private browsing errors.
    }
  }

  override remove(key: string): void {
    if (!this.storage) return;
    try {
      this.storage.removeItem(key);
    } catch {
      // Ignore storage errors.
    }
  }
}

export const defaultColumnSettingStore = new LocalStorageColumnSettingStore();

export function normalizeColumnSettings(
  raw: Partial<ProTableColumnSettingsState> | null | undefined,
  availableIds: ReadonlyArray<string>,
  defaultDensity?: ProTableDensity,
): ProTableColumnSettingsState {
  const availableSet = new Set(availableIds);
  const visibility: Record<string, boolean> = {};
  if (raw?.columnVisibility) {
    for (const [id, visible] of Object.entries(raw.columnVisibility)) {
      if (availableSet.has(id)) {
        visibility[id] = visible;
      }
    }
  }

  const order = (raw?.columnOrder ?? []).filter((id) => availableSet.has(id));
  const leftPin = (raw?.columnPinning?.left ?? []).filter((id) => availableSet.has(id));
  const rightPin = (raw?.columnPinning?.right ?? []).filter((id) => availableSet.has(id));

  return {
    columnVisibility: visibility,
    columnOrder: order,
    columnPinning:
      leftPin.length > 0 || rightPin.length > 0
        ? {
            ...(leftPin.length > 0 ? { left: leftPin } : undefined),
            ...(rightPin.length > 0 ? { right: rightPin } : undefined),
          }
        : EMPTY_SETTINGS.columnPinning,
    density: raw?.density ?? defaultDensity,
  };
}

function buildStorageKey(key: string | QueryKeyLike | undefined): string | null {
  if (!key) return null;
  if (typeof key === "string") {
    return `${STORAGE_PREFIX}${key}`;
  }
  try {
    return `${STORAGE_PREFIX}${JSON.stringify(key)}`;
  } catch {
    return `${STORAGE_PREFIX}${String(key)}`;
  }
}

export interface UseColumnSettingsOptions {
  availableColumnIds: ReadonlyArray<string>;
  columnSettingKey?: string | QueryKeyLike;
  store?: ProTableColumnSettingStoreLike;
  controlledSettings?: Partial<ProTableColumnSettingsState> | null;
  onControlledChange?: (settings: ProTableColumnSettingsState) => void;
  defaultDensity?: ProTableDensity;
}

export function useColumnSettings({
  availableColumnIds,
  columnSettingKey,
  store,
  controlledSettings,
  onControlledChange,
  defaultDensity = "default",
}: UseColumnSettingsOptions) {
  const storageKey = React.useMemo(() => buildStorageKey(columnSettingKey), [columnSettingKey]);
  const resolvedStore = store ?? defaultColumnSettingStore;
  const isControlled = controlledSettings !== undefined;
  const isReady = !isControlled || controlledSettings !== null;

  const [internalSettings, setInternalSettings] = React.useState<ProTableColumnSettingsState>(() => {
    if (storageKey) {
      const stored = resolvedStore.get(storageKey);
      if (stored) {
        return normalizeColumnSettings(stored, availableColumnIds, defaultDensity);
      }
    }
    return {
      ...EMPTY_SETTINGS,
      density: defaultDensity,
    };
  });

  React.useEffect(() => {
    if (isControlled || !storageKey) return;
    const stored = resolvedStore.get(storageKey);
    if (stored) {
      setInternalSettings(normalizeColumnSettings(stored, availableColumnIds, defaultDensity));
    }
  }, [availableColumnIds, defaultDensity, isControlled, resolvedStore, storageKey]);

  const settings = React.useMemo<ProTableColumnSettingsState>(() => {
    if (isControlled) {
      return normalizeColumnSettings(controlledSettings, availableColumnIds, defaultDensity);
    }
    return normalizeColumnSettings(internalSettings, availableColumnIds, defaultDensity);
  }, [availableColumnIds, controlledSettings, defaultDensity, internalSettings, isControlled]);

  const latestSettingsRef = React.useRef(settings);
  latestSettingsRef.current = settings;

  const updateSettings = React.useCallback(
    (
      updater:
        | ProTableColumnSettingsState
        | ((prev: ProTableColumnSettingsState) => ProTableColumnSettingsState),
    ) => {
      const nextRaw = typeof updater === "function" ? updater(latestSettingsRef.current) : updater;
      const normalized = normalizeColumnSettings(nextRaw, availableColumnIds, defaultDensity);
      latestSettingsRef.current = normalized;
      if (isControlled) {
        onControlledChange?.(normalized);
        return;
      }
      setInternalSettings(normalized);
      if (storageKey) {
        resolvedStore.set(storageKey, normalized);
      }
    },
    [
      availableColumnIds,
      defaultDensity,
      isControlled,
      onControlledChange,
      resolvedStore,
      storageKey,
    ],
  );

  const resetSettings = React.useCallback(() => {
    const empty: ProTableColumnSettingsState = {
      columnVisibility: {},
      columnOrder: [],
      columnPinning: {},
      density: defaultDensity,
    };
    if (isControlled) {
      onControlledChange?.(empty);
      return;
    }
    setInternalSettings(empty);
    if (storageKey) {
      resolvedStore.remove?.(storageKey);
    }
  }, [defaultDensity, isControlled, onControlledChange, resolvedStore, storageKey]);

  return {
    settings,
    isReady,
    updateSettings,
    resetSettings,
  };
}
