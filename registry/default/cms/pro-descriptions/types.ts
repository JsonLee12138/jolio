import type * as React from "react";
import type { DataRecord, DataValue } from "@/lib/utils";

export interface ProDescriptionEnumOption {
  label: React.ReactNode;
  variant?: "default" | "secondary" | "destructive" | "outline";
}

export type ProDescriptionValueEnum = Record<string, ProDescriptionEnumOption | React.ReactNode>;

export interface ProDescriptionItem<TData = DataRecord> {
  key?: string;
  dataIndex?: Extract<keyof TData, string> | (string & {});
  label: React.ReactNode;
  span?: number;
  copyable?: boolean;
  copyText?: (value: DataValue, data: TData) => string;
  emptyText?: React.ReactNode;
  valueEnum?: ProDescriptionValueEnum;
  hidden?: boolean;
  render?: (value: DataValue, data: TData) => React.ReactNode;
}

export interface ProDescriptionsProps<TData = DataRecord> {
  data?: TData;
  items: ReadonlyArray<ProDescriptionItem<TData>>;
  title?: React.ReactNode;
  description?: React.ReactNode;
  extra?: React.ReactNode;
  variant?: "plain" | "bordered";
  layout?: "horizontal" | "vertical";
  columns?: 1 | 2 | 3 | 4;
  size?: "sm" | "default";
  loading?: boolean;
  emptyText?: React.ReactNode;
  className?: string;
}
