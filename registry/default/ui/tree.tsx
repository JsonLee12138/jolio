"use client";

import * as React from "react";
import { CheckIcon, ChevronRightIcon, MinusIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TreeNodeData {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  disabled?: boolean;
  selectable?: boolean;
  children?: ReadonlyArray<TreeNodeData>;
}

export interface IndexedTreeNode {
  id: string;
  node: TreeNodeData;
  parentId: string | null;
  ancestorIds: string[];
  descendantIds: string[];
  childIds: string[];
  depth: number;
  pathLabels: string[];
}

export interface TreeIndex {
  byId: Map<string, IndexedTreeNode>;
  orderedIds: string[];
}

export interface TreeCheckState {
  checkedSet: Set<string>;
  halfCheckedSet: Set<string>;
}

export interface FilteredTreeResult {
  filteredNodes: TreeNodeData[];
  matchedIds: Set<string>;
  autoExpandedIds: string[];
}

export type TreeSelectionMode = "none" | "single" | "multiple";

export interface TreeNodeRenderState {
  expanded: boolean;
  selected: boolean;
  checked: boolean;
  halfChecked: boolean;
  matched: boolean;
  disabled: boolean;
  depth: number;
  hasChildren: boolean;
}

export interface TreeProps {
  data: ReadonlyArray<TreeNodeData>;
  selectionMode?: TreeSelectionMode;
  checkable?: boolean;
  checkStrictly?: boolean;
  selectedKeys?: ReadonlyArray<string>;
  defaultSelectedKeys?: ReadonlyArray<string>;
  onSelectedKeysChange?: (keys: string[], info: { node: TreeNodeData; selected: boolean }) => void;
  checkedKeys?: ReadonlyArray<string>;
  defaultCheckedKeys?: ReadonlyArray<string>;
  onCheckedKeysChange?: (
    keys: string[],
    info: { node: TreeNodeData; checked: boolean; halfCheckedKeys: string[] },
  ) => void;
  expandedKeys?: ReadonlyArray<string>;
  defaultExpandedKeys?: ReadonlyArray<string>;
  onExpandedKeysChange?: (keys: string[]) => void;
  defaultExpandAll?: boolean;
  searchQuery?: string;
  showLines?: boolean;
  emptyText?: React.ReactNode;
  renderNode?: (node: TreeNodeData, state: TreeNodeRenderState) => React.ReactNode;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export function buildTreeIndex(nodes: ReadonlyArray<TreeNodeData>): TreeIndex {
  const byId = new Map<string, IndexedTreeNode>();
  const orderedIds: string[] = [];

  function visit(
    list: ReadonlyArray<TreeNodeData>,
    parentId: string | null,
    ancestors: string[],
    parentLabels: string[],
    depth: number,
  ): string[] {
    const branchIds: string[] = [];

    for (const node of list) {
      orderedIds.push(node.id);
      const pathLabels = [...parentLabels, node.label];
      const childNodes = node.children ?? [];
      const childIds = childNodes.map((child) => child.id);

      const entry: IndexedTreeNode = {
        id: node.id,
        node,
        parentId,
        ancestorIds: ancestors,
        descendantIds: [],
        childIds,
        depth,
        pathLabels,
      };

      byId.set(node.id, entry);

      const descendants = visit(
        childNodes,
        node.id,
        [...ancestors, node.id],
        pathLabels,
        depth + 1,
      );

      entry.descendantIds = descendants;
      branchIds.push(node.id, ...descendants);
    }

    return branchIds;
  }

  visit(nodes, null, [], [], 0);

  return { byId, orderedIds };
}

export function computeTreeCheckState(
  index: TreeIndex,
  checkedKeys: ReadonlyArray<string>,
  checkStrictly: boolean,
): TreeCheckState {
  const checkedSet = new Set<string>();
  const halfCheckedSet = new Set<string>();

  for (const key of checkedKeys) {
    if (index.byId.has(key)) {
      checkedSet.add(key);
    }
  }

  if (checkStrictly) {
    return { checkedSet, halfCheckedSet };
  }

  // Propagate parent checked state down to enabled descendants.
  for (const id of index.orderedIds) {
    if (!checkedSet.has(id)) {
      continue;
    }

    const entry = index.byId.get(id);

    if (!entry) {
      continue;
    }

    for (const descId of entry.descendantIds) {
      const descEntry = index.byId.get(descId);

      if (descEntry && !descEntry.node.disabled) {
        checkedSet.add(descId);
      }
    }
  }

  // Reconcile parent states bottom-up so partial/all states are deterministic.
  for (let i = index.orderedIds.length - 1; i >= 0; i -= 1) {
    const id = index.orderedIds[i]!;
    const entry = index.byId.get(id);

    if (!entry || entry.childIds.length === 0) {
      continue;
    }

    let enabledChildCount = 0;
    let enabledCheckedCount = 0;
    let anyCheckedOrHalf = false;

    for (const childId of entry.childIds) {
      const childEntry = index.byId.get(childId);

      if (!childEntry) {
        continue;
      }

      const childChecked = checkedSet.has(childId);
      const childHalf = halfCheckedSet.has(childId);

      if (childChecked || childHalf) {
        anyCheckedOrHalf = true;
      }

      if (!childEntry.node.disabled) {
        enabledChildCount += 1;

        if (childChecked) {
          enabledCheckedCount += 1;
        }
      }
    }

    if (enabledChildCount > 0 && enabledCheckedCount === enabledChildCount) {
      checkedSet.add(id);
      halfCheckedSet.delete(id);
    } else if (anyCheckedOrHalf) {
      checkedSet.delete(id);
      halfCheckedSet.add(id);
    } else {
      checkedSet.delete(id);
      halfCheckedSet.delete(id);
    }
  }

  return { checkedSet, halfCheckedSet };
}

export interface TreeToggleResult {
  checkedKeys: string[];
  halfCheckedKeys: string[];
  checked: boolean;
}

export function toggleTreeNodeCheck(
  index: TreeIndex,
  currentCheckedKeys: ReadonlyArray<string>,
  targetId: string,
  checkStrictly: boolean,
): TreeToggleResult {
  const entry = index.byId.get(targetId);

  if (!entry || entry.node.disabled) {
    const state = computeTreeCheckState(index, currentCheckedKeys, checkStrictly);

    return {
      checkedKeys: Array.from(state.checkedSet),
      halfCheckedKeys: Array.from(state.halfCheckedSet),
      checked: state.checkedSet.has(targetId),
    };
  }

  if (checkStrictly) {
    const next = new Set(currentCheckedKeys);
    const shouldCheck = !next.has(targetId);

    if (shouldCheck) {
      next.add(targetId);
    } else {
      next.delete(targetId);
    }

    return {
      checkedKeys: index.orderedIds.filter((id) => next.has(id)),
      halfCheckedKeys: [],
      checked: shouldCheck,
    };
  }

  const beforeState = computeTreeCheckState(index, currentCheckedKeys, false);
  const nextRaw = new Set(beforeState.checkedSet);
  const shouldCheck = !beforeState.checkedSet.has(targetId);

  if (shouldCheck) {
    nextRaw.add(targetId);

    for (const descId of entry.descendantIds) {
      const desc = index.byId.get(descId);

      if (desc && !desc.node.disabled) {
        nextRaw.add(descId);
      }
    }
  } else {
    nextRaw.delete(targetId);

    for (const descId of entry.descendantIds) {
      const desc = index.byId.get(descId);

      if (desc && !desc.node.disabled) {
        nextRaw.delete(descId);
      }
    }

    for (const ancId of entry.ancestorIds) {
      nextRaw.delete(ancId);
    }
  }

  const afterState = computeTreeCheckState(index, Array.from(nextRaw), false);

  return {
    checkedKeys: index.orderedIds.filter((id) => afterState.checkedSet.has(id)),
    halfCheckedKeys: index.orderedIds.filter((id) => afterState.halfCheckedSet.has(id)),
    checked: shouldCheck,
  };
}

export function filterTreeNodes(
  nodes: ReadonlyArray<TreeNodeData>,
  query: string,
): FilteredTreeResult {
  const trimmed = query.trim().toLowerCase();

  if (!trimmed) {
    return {
      filteredNodes: [...nodes],
      matchedIds: new Set<string>(),
      autoExpandedIds: [],
    };
  }

  const matchedIds = new Set<string>();
  const autoExpandedSet = new Set<string>();

  function visit(list: ReadonlyArray<TreeNodeData>): TreeNodeData[] {
    const out: TreeNodeData[] = [];

    for (const node of list) {
      const text = `${node.label} ${node.description ?? ""}`.toLowerCase();
      const selfMatches = text.includes(trimmed);

      if (selfMatches) {
        matchedIds.add(node.id);
      }

      const filteredChildren = node.children ? visit(node.children) : [];

      if (selfMatches || filteredChildren.length > 0) {
        if (filteredChildren.length > 0) {
          autoExpandedSet.add(node.id);
        }

        out.push({
          ...node,
          children: filteredChildren.length > 0 ? filteredChildren : node.children,
        });
      }
    }

    return out;
  }

  return {
    filteredNodes: visit(nodes),
    matchedIds,
    autoExpandedIds: Array.from(autoExpandedSet),
  };
}

function collectExpandableIds(nodes: ReadonlyArray<TreeNodeData>): string[] {
  const ids: string[] = [];

  function walk(list: ReadonlyArray<TreeNodeData>) {
    for (const node of list) {
      if (node.children && node.children.length > 0) {
        ids.push(node.id);
        walk(node.children);
      }
    }
  }

  walk(nodes);

  return ids;
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const trimmed = query.trim();

  if (!trimmed) {
    return text;
  }

  const lower = text.toLowerCase();
  const needle = trimmed.toLowerCase();
  const idx = lower.indexOf(needle);

  if (idx === -1) {
    return text;
  }

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + trimmed.length);
  const after = text.slice(idx + trimmed.length);

  return (
    <>
      {before}
      <mark className="rounded-xs bg-primary/15 px-0.5 font-medium text-foreground">{match}</mark>
      {after}
    </>
  );
}

interface TreeBranchProps {
  nodes: ReadonlyArray<TreeNodeData>;
  index: TreeIndex;
  depth: number;
  expandedSet: Set<string>;
  selectedSet: Set<string>;
  checkedSet: Set<string>;
  halfCheckedSet: Set<string>;
  matchedIds: Set<string>;
  focusedId: string | null;
  checkable: boolean;
  selectionMode: TreeSelectionMode;
  showLines: boolean;
  searchQuery: string;
  renderNode?: (node: TreeNodeData, state: TreeNodeRenderState) => React.ReactNode;
  itemRefs: React.RefObject<Map<string, HTMLLIElement>>;
  onToggleExpand: (id: string) => void;
  onActivateSelect: (node: TreeNodeData) => void;
  onActivateCheck: (node: TreeNodeData) => void;
  onFocusItem: (id: string) => void;
  onKeyDownItem: (event: React.KeyboardEvent<HTMLLIElement>, entry: IndexedTreeNode) => void;
}

function TreeBranch({
  nodes,
  index,
  depth,
  expandedSet,
  selectedSet,
  checkedSet,
  halfCheckedSet,
  matchedIds,
  focusedId,
  checkable,
  selectionMode,
  showLines,
  searchQuery,
  renderNode,
  itemRefs,
  onToggleExpand,
  onActivateSelect,
  onActivateCheck,
  onFocusItem,
  onKeyDownItem,
}: TreeBranchProps) {
  return (
    <>
      {nodes.map((node, idx) => {
        const entry = index.byId.get(node.id);
        const hasChildren = Boolean(node.children && node.children.length > 0);
        const isExpanded = hasChildren && expandedSet.has(node.id);
        const isSelected = selectionMode !== "none" && selectedSet.has(node.id);
        const isChecked = checkable && checkedSet.has(node.id);
        const isHalfChecked = checkable && halfCheckedSet.has(node.id);
        const isDisabled = Boolean(node.disabled);
        const isSelectable = selectionMode !== "none" && node.selectable !== false;
        const isMatched = matchedIds.has(node.id);
        const isFocused = focusedId === node.id;

        const renderState: TreeNodeRenderState = {
          expanded: isExpanded,
          selected: isSelected,
          checked: isChecked,
          halfChecked: isHalfChecked,
          matched: isMatched,
          disabled: isDisabled,
          depth,
          hasChildren,
        };

        return (
          <li
            key={node.id}
            ref={(el) => {
              if (el) {
                itemRefs.current.set(node.id, el);
              } else {
                itemRefs.current.delete(node.id);
              }
            }}
            role="treeitem"
            data-node-id={node.id}
            aria-level={depth + 1}
            aria-setsize={nodes.length}
            aria-posinset={idx + 1}
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-selected={isSelectable ? isSelected : undefined}
            aria-checked={checkable ? (isHalfChecked ? "mixed" : isChecked) : undefined}
            aria-disabled={isDisabled ? true : undefined}
            tabIndex={isFocused ? 0 : -1}
            onFocus={(event) => {
              event.stopPropagation();
              onFocusItem(node.id);
            }}
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget) {
                return;
              }

              onKeyDownItem(
                event,
                entry ?? {
                  id: node.id,
                  node,
                  parentId: null,
                  ancestorIds: [],
                  descendantIds: [],
                  childIds: [],
                  depth,
                  pathLabels: [node.label],
                },
              );
            }}
            className="outline-none"
          >
            <div
              onClick={(event) => {
                event.stopPropagation();
                itemRefs.current.get(node.id)?.focus();
                onFocusItem(node.id);

                if (isDisabled) {
                  return;
                }

                if (isSelectable) {
                  onActivateSelect(node);
                } else if (checkable) {
                  onActivateCheck(node);
                } else if (hasChildren) {
                  onToggleExpand(node.id);
                }
              }}
              className={cn(
                "group/tree-row flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm transition-colors select-none",
                "hover:bg-accent/70 hover:text-accent-foreground",
                "[[role=treeitem]:focus-visible>&]:ring-2 [[role=treeitem]:focus-visible>&]:ring-ring",
                isSelected && "bg-accent font-medium text-accent-foreground",
                isDisabled && "cursor-not-allowed opacity-50 hover:bg-transparent",
              )}
              style={{ paddingLeft: `${depth * 18 + 8}px` }}
            >
              {hasChildren ? (
                <span
                  aria-hidden="true"
                  onClick={(event) => {
                    event.stopPropagation();
                    itemRefs.current.get(node.id)?.focus();
                    onFocusItem(node.id);
                    onToggleExpand(node.id);
                  }}
                  className="inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <ChevronRightIcon
                    className={cn(
                      "size-3.5 transition-transform duration-150",
                      isExpanded && "rotate-90",
                    )}
                  />
                </span>
              ) : (
                <span aria-hidden="true" className="inline-flex size-5 shrink-0" />
              )}

              {checkable && (
                <span
                  aria-hidden="true"
                  onClick={(event) => {
                    event.stopPropagation();
                    itemRefs.current.get(node.id)?.focus();
                    onFocusItem(node.id);

                    if (!isDisabled) {
                      onActivateCheck(node);
                    }
                  }}
                  className={cn(
                    "inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                    isChecked || isHalfChecked
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background group-hover/tree-row:border-primary/60",
                  )}
                >
                  {isHalfChecked ? (
                    <MinusIcon className="size-3 stroke-[2.5]" />
                  ) : isChecked ? (
                    <CheckIcon className="size-3 stroke-[2.5]" />
                  ) : null}
                </span>
              )}

              {renderNode ? (
                <div className="min-w-0 flex-1">{renderNode(node, renderState)}</div>
              ) : (
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  {node.icon && (
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-muted-foreground [&>svg]:size-4"
                    >
                      {node.icon}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-foreground">
                      {highlightMatch(node.label, searchQuery)}
                    </div>
                    {node.description && (
                      <div className="truncate text-xs text-muted-foreground">
                        {highlightMatch(node.description, searchQuery)}
                      </div>
                    )}
                  </div>
                  {node.badge && <span className="shrink-0">{node.badge}</span>}
                </div>
              )}
            </div>

            {hasChildren && isExpanded && node.children && (
              <ul
                role="group"
                className={cn(
                  "flex flex-col gap-0.5",
                  showLines && "ml-[17px] border-l border-border/70",
                )}
              >
                <TreeBranch
                  nodes={node.children}
                  index={index}
                  depth={depth + 1}
                  expandedSet={expandedSet}
                  selectedSet={selectedSet}
                  checkedSet={checkedSet}
                  halfCheckedSet={halfCheckedSet}
                  matchedIds={matchedIds}
                  focusedId={focusedId}
                  checkable={checkable}
                  selectionMode={selectionMode}
                  showLines={showLines}
                  searchQuery={searchQuery}
                  renderNode={renderNode}
                  itemRefs={itemRefs}
                  onToggleExpand={onToggleExpand}
                  onActivateSelect={onActivateSelect}
                  onActivateCheck={onActivateCheck}
                  onFocusItem={onFocusItem}
                  onKeyDownItem={onKeyDownItem}
                />
              </ul>
            )}
          </li>
        );
      })}
    </>
  );
}

export function Tree({
  data,
  selectionMode = "single",
  checkable = false,
  checkStrictly = false,
  selectedKeys,
  defaultSelectedKeys = [],
  onSelectedKeysChange,
  checkedKeys,
  defaultCheckedKeys = [],
  onCheckedKeysChange,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedKeysChange,
  defaultExpandAll = false,
  searchQuery = "",
  showLines = true,
  emptyText = "No matching items",
  renderNode,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: TreeProps) {
  const itemRefs = React.useRef<Map<string, HTMLLIElement>>(new Map());

  const [internalExpanded, setInternalExpanded] = React.useState<string[]>(() => {
    if (defaultExpandedKeys) {
      return [...defaultExpandedKeys];
    }

    if (defaultExpandAll) {
      return collectExpandableIds(data);
    }

    return [];
  });

  const [internalSelected, setInternalSelected] = React.useState<string[]>(() => [
    ...defaultSelectedKeys,
  ]);

  const [internalChecked, setInternalChecked] = React.useState<string[]>(() => [
    ...defaultCheckedKeys,
  ]);

  const activeExpanded = expandedKeys ?? internalExpanded;
  const activeSelected = selectedKeys ?? internalSelected;
  const activeChecked = checkedKeys ?? internalChecked;

  const fullIndex = React.useMemo(() => buildTreeIndex(data), [data]);

  const { filteredNodes, matchedIds, autoExpandedIds } = React.useMemo(
    () => filterTreeNodes(data, searchQuery),
    [data, searchQuery],
  );

  const visibleTreeIndex = React.useMemo(() => buildTreeIndex(filteredNodes), [filteredNodes]);

  const expandedSet = React.useMemo(() => {
    if (searchQuery.trim()) {
      return new Set<string>([...activeExpanded, ...autoExpandedIds]);
    }

    return new Set<string>(activeExpanded);
  }, [activeExpanded, autoExpandedIds, searchQuery]);

  const selectedSet = React.useMemo(() => new Set<string>(activeSelected), [activeSelected]);

  const { checkedSet, halfCheckedSet } = React.useMemo(
    () => computeTreeCheckState(fullIndex, activeChecked, checkStrictly),
    [fullIndex, activeChecked, checkStrictly],
  );

  // Build flat list of currently visible node IDs for roving focus & arrow-key navigation.
  const visibleRowIds = React.useMemo(() => {
    const ids: string[] = [];

    function collect(nodes: ReadonlyArray<TreeNodeData>) {
      for (const node of nodes) {
        ids.push(node.id);

        if (node.children && node.children.length > 0 && expandedSet.has(node.id)) {
          collect(node.children);
        }
      }
    }

    collect(filteredNodes);

    return ids;
  }, [filteredNodes, expandedSet]);

  const [focusedId, setFocusedId] = React.useState<string | null>(() => visibleRowIds[0] ?? null);

  const resolvedFocusId =
    focusedId && visibleRowIds.includes(focusedId) ? focusedId : (visibleRowIds[0] ?? null);

  const setExpanded = React.useCallback(
    (next: string[]) => {
      if (expandedKeys === undefined) {
        setInternalExpanded(next);
      }

      onExpandedKeysChange?.(next);
    },
    [expandedKeys, onExpandedKeysChange],
  );

  const toggleExpand = React.useCallback(
    (id: string) => {
      const next = new Set(activeExpanded);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      setExpanded(Array.from(next));
    },
    [activeExpanded, setExpanded],
  );

  const activateSelect = React.useCallback(
    (node: TreeNodeData) => {
      if (selectionMode === "none" || node.disabled || node.selectable === false) {
        return;
      }

      let next: string[];
      let selected: boolean;

      if (selectionMode === "single") {
        selected = true;
        next = [node.id];
      } else {
        const set = new Set(activeSelected);

        if (set.has(node.id)) {
          set.delete(node.id);
          selected = false;
        } else {
          set.add(node.id);
          selected = true;
        }

        next = Array.from(set);
      }

      if (selectedKeys === undefined) {
        setInternalSelected(next);
      }

      onSelectedKeysChange?.(next, { node, selected });
    },
    [activeSelected, onSelectedKeysChange, selectedKeys, selectionMode],
  );

  const activateCheck = React.useCallback(
    (node: TreeNodeData) => {
      if (!checkable || node.disabled) {
        return;
      }

      const result = toggleTreeNodeCheck(fullIndex, activeChecked, node.id, checkStrictly);

      if (checkedKeys === undefined) {
        setInternalChecked(result.checkedKeys);
      }

      onCheckedKeysChange?.(result.checkedKeys, {
        node,
        checked: result.checked,
        halfCheckedKeys: result.halfCheckedKeys,
      });
    },
    [activeChecked, checkStrictly, checkable, checkedKeys, fullIndex, onCheckedKeysChange],
  );

  const focusNode = React.useCallback((id: string) => {
    setFocusedId(id);
    itemRefs.current.get(id)?.focus();
  }, []);

  const handleKeyDownItem = React.useCallback(
    (event: React.KeyboardEvent<HTMLLIElement>, entry: IndexedTreeNode) => {
      const currentIdx = visibleRowIds.indexOf(entry.id);
      const hasChildren = Boolean(entry.node.children && entry.node.children.length > 0);
      const isExpanded = expandedSet.has(entry.id);

      switch (event.key) {
        case "ArrowDown": {
          event.preventDefault();
          const nextId = visibleRowIds[Math.min(currentIdx + 1, visibleRowIds.length - 1)];

          if (nextId) {
            focusNode(nextId);
          }

          break;
        }

        case "ArrowUp": {
          event.preventDefault();
          const prevId = visibleRowIds[Math.max(currentIdx - 1, 0)];

          if (prevId) {
            focusNode(prevId);
          }

          break;
        }

        case "ArrowRight": {
          event.preventDefault();

          if (hasChildren && !isExpanded) {
            toggleExpand(entry.id);
          } else if (hasChildren && isExpanded && entry.node.children?.[0]) {
            focusNode(entry.node.children[0].id);
          }

          break;
        }

        case "ArrowLeft": {
          event.preventDefault();

          if (hasChildren && isExpanded) {
            toggleExpand(entry.id);
          } else if (entry.parentId) {
            focusNode(entry.parentId);
          }

          break;
        }

        case "Home": {
          event.preventDefault();

          if (visibleRowIds[0]) {
            focusNode(visibleRowIds[0]);
          }

          break;
        }

        case "End": {
          event.preventDefault();
          const lastId = visibleRowIds[visibleRowIds.length - 1];

          if (lastId) {
            focusNode(lastId);
          }

          break;
        }

        case " ": {
          event.preventDefault();

          if (!entry.node.disabled) {
            if (checkable) {
              activateCheck(entry.node);
            } else if (selectionMode !== "none" && entry.node.selectable !== false) {
              activateSelect(entry.node);
            }
          }

          break;
        }

        case "Enter": {
          event.preventDefault();

          if (!entry.node.disabled) {
            if (selectionMode !== "none" && entry.node.selectable !== false) {
              activateSelect(entry.node);
            } else if (checkable) {
              activateCheck(entry.node);
            } else if (hasChildren) {
              toggleExpand(entry.id);
            }
          }

          break;
        }

        default:
          break;
      }
    },
    [
      activateCheck,
      activateSelect,
      checkable,
      expandedSet,
      focusNode,
      selectionMode,
      toggleExpand,
      visibleRowIds,
    ],
  );

  if (filteredNodes.length === 0) {
    return (
      <div
        role="status"
        data-slot="tree-empty"
        className={cn(
          "flex min-h-20 items-center justify-center rounded-md px-3 py-6 text-center text-sm text-muted-foreground",
          className,
        )}
      >
        {emptyText}
      </div>
    );
  }

  return (
    <ul
      role="tree"
      data-slot="tree"
      aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Tree navigation")}
      aria-labelledby={ariaLabelledBy}
      aria-multiselectable={selectionMode === "multiple" || checkable ? true : undefined}
      className={cn("flex flex-col gap-0.5 text-sm", className)}
    >
      <TreeBranch
        nodes={filteredNodes}
        index={visibleTreeIndex}
        depth={0}
        expandedSet={expandedSet}
        selectedSet={selectedSet}
        checkedSet={checkedSet}
        halfCheckedSet={halfCheckedSet}
        matchedIds={matchedIds}
        focusedId={resolvedFocusId}
        checkable={checkable}
        selectionMode={selectionMode}
        showLines={showLines}
        searchQuery={searchQuery}
        renderNode={renderNode}
        itemRefs={itemRefs}
        onToggleExpand={toggleExpand}
        onActivateSelect={activateSelect}
        onActivateCheck={activateCheck}
        onFocusItem={setFocusedId}
        onKeyDownItem={handleKeyDownItem}
      />
    </ul>
  );
}
