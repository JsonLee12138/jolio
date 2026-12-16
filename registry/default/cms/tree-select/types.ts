import type * as React from "react";
import type { TreeNodeData } from "@/components/ui/tree";

export type TreeSelectValue = string | string[] | undefined;

export interface TreeSelectProps {
  id?: string;
  data: ReadonlyArray<TreeNodeData>;
  multiple?: boolean;
  checkStrictly?: boolean;
  value?: TreeSelectValue;
  defaultValue?: TreeSelectValue;
  onChange?: (value: string | string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  clearable?: boolean;
  maxTagCount?: number;
  showPath?: boolean;
  defaultExpandAll?: boolean;
  disabled?: boolean;
  emptyText?: React.ReactNode;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}
