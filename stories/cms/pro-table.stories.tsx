import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { DownloadIcon, PlusIcon, RefreshCwIcon, Trash2Icon } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  ProTable,
  ProTableProvider,
  useProTableQuery,
  type ProTableEnumOption,
  type ProTableRequestParams,
} from "@/components/cms/pro-table";
import { matchesClientSearchValues } from "@/components/cms/pro-table/utils";
import type { SearchFieldConfig } from "@/components/cms/search-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { dayjs } from "@/lib/date";
import { isNumber } from "@/lib/utils";
import { StoryText, useStoryLocale } from "../story-i18n";

type ArticleStatus = "published" | "review" | "draft" | "archived";

type ArticleCategory = "engineering" | "design" | "release" | "security" | "guide";

interface ArticleRecord {
  id: string;
  title: string;
  slug: string;
  status: ArticleStatus;
  category: ArticleCategory;
  tags: string[];
  author: string;
  views: number;
  featured: boolean;
  publishedAt: string;
  summary: string;
}

type ArticleSearchParams = {
  keyword?: string;
  status?: ArticleStatus;
  category?: ArticleCategory;
  tags?: string[];
  views?: [number | undefined, number | undefined];
  publishedAt?: [string, string];
  featured?: boolean;
};

function getStatusEnum(isZh: boolean): ProTableEnumOption[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    { label: t("Published", "已发布"), value: "published", badgeVariant: "default" },
    { label: t("In Review", "审核中"), value: "review", badgeVariant: "secondary" },
    { label: t("Draft", "草稿"), value: "draft", badgeVariant: "outline" },
    { label: t("Archived", "已归档"), value: "archived", badgeVariant: "destructive" },
  ];
}

function getCategoryOptions(isZh: boolean): ProTableEnumOption[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    { label: t("Engineering", "工程技术"), value: "engineering", badgeVariant: "secondary" },
    { label: t("Design System", "设计系统"), value: "design", badgeVariant: "outline" },
    { label: t("Release Notes", "发布说明"), value: "release", badgeVariant: "default" },
    { label: t("Security", "安全"), value: "security", badgeVariant: "destructive" },
    { label: t("Guides", "指南"), value: "guide", badgeVariant: "secondary" },
  ];
}

function getTagOptions(isZh: boolean): ProTableEnumOption[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    { label: "React 19", value: "react-19" },
    { label: "Base UI", value: "base-ui" },
    { label: "Tailwind v4", value: "tailwind-v4" },
    { label: t("Accessibility", "无障碍"), value: "a11y" },
    { label: t("Performance", "性能"), value: "perf" },
    { label: t("Registry", "注册表"), value: "registry" },
  ];
}

function fetchCategoryEnum(isZh: boolean): Promise<ProTableEnumOption[]> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(getCategoryOptions(isZh)), 60);
  });
}

const AUTHORS = [
  "Alice Chen",
  "Bob Miller",
  "Clara Lin",
  "Devon Park",
  "Elena Vance",
  "Frank Zhao",
];

const TITLE_TEMPLATES = [
  "Designing Accessible Data Tables with Keyboard Navigation",
  "Migrating Component Registries to Tailwind CSS v4 Tokens",
  "Zero-Bundle Source Distribution Patterns for React 19",
  "Hardening Content Security Policies for Multi-Tenant Portals",
  "Composable SearchForm Architecture with Dynamic Column Metadata",
  "Optimizing Sticky Table Headers and Pinned Columns at Scale",
  "Release 2.4: New Date Pickers, Clearable Inputs, and Motion Presets",
  "Building Reliable Server-Side Pagination with TanStack Query",
  "Audit Checklist for WCAG 2.2 AA Focus Indicators and Contrast",
  "Incremental Static Storybook Previews on Cloudflare Pages",
  "Structuring Multi-Select Combobox Tags for Enterprise Filters",
  "Practical Guide to Column Pinning and User Preference Persistence",
];

const TITLE_TEMPLATES_ZH = [
  "支持键盘导航的无障碍数据表格设计",
  "将组件注册表迁移至 Tailwind CSS v4 Token",
  "面向 React 19 的零打包源码分发模式",
  "加固多租户门户的内容安全策略",
  "基于动态列元数据的可组合 SearchForm 架构",
  "大规模场景下的吸顶表头与固定列性能优化",
  "2.4 版本发布：全新日期选择器、可清除输入框与动效预设",
  "使用 TanStack Query 构建可靠的服务端分页",
  "WCAG 2.2 AA 焦点指示器与对比度审计清单",
  "Cloudflare Pages 增量静态 Storybook 预览实践",
  "企业级筛选器中的多选 Combobox 标签结构设计",
  "列固定与用户偏好持久化实用指南",
];

const CATEGORY_ZH_LABELS: Record<ArticleCategory, string> = {
  engineering: "工程技术",
  design: "设计系统",
  release: "发布说明",
  security: "安全",
  guide: "指南",
};

const TAG_COMBOS: string[][] = [
  ["react-19", "base-ui"],
  ["tailwind-v4", "registry"],
  ["a11y", "base-ui"],
  ["perf", "react-19"],
  ["registry", "a11y"],
  ["tailwind-v4", "perf"],
];

const STATUSES: ArticleStatus[] = ["published", "review", "draft", "archived"];
const CATEGORIES: ArticleCategory[] = ["engineering", "design", "release", "security", "guide"];

function getMockArticles(isZh: boolean): ArticleRecord[] {
  const templates = isZh ? TITLE_TEMPLATES_ZH : TITLE_TEMPLATES;

  return Array.from({ length: 36 }, (_, index) => {
    const num = index + 1;

    const titleBase =
      templates[index % templates.length] ?? (isZh ? "未命名文章" : "Untitled Article");

    const status = STATUSES[index % STATUSES.length] ?? "published";
    const category = CATEGORIES[index % CATEGORIES.length] ?? "engineering";
    const author = AUTHORS[index % AUTHORS.length] ?? "Alice Chen";
    const tags = TAG_COMBOS[index % TAG_COMBOS.length] ?? ["react-19"];
    const views = 180 + ((index * 317) % 4800);
    const featured = index % 4 === 0;

    const publishedAt = dayjs("2026-12-15")
      .subtract(index * 2, "day")
      .format("YYYY-MM-DD");

    return {
      id: `ART-${String(1000 + num)}`,
      title: `${titleBase} (#${num})`,
      slug: `${category}-article-${num}`,
      status,
      category,
      tags,
      author,
      views,
      featured,
      publishedAt,
      summary: isZh
        ? `由 ${author} 为 Jolio CMS 注册表编写的第 #${num} 篇${CATEGORY_ZH_LABELS[category]}规范指南。`
        : `Operational guide #${num} covering ${category} standards, authored by ${author} for the Jolio CMS registry.`,
    };
  });
}

function getExtraKeywordField(isZh: boolean): SearchFieldConfig<ArticleSearchParams>[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    {
      name: "keyword",
      label: t("Keyword", "关键词"),
      type: "input",
      order: 1,
      placeholder: t("Search ID, title, or author...", "搜索 ID、标题或作者..."),
      tooltip: t(
        "Matches across ID, title, slug, author, and summary via mock API.",
        "通过模拟 API 匹配 ID、标题、标识、作者与摘要。",
      ),
    },
  ];
}

function getMockFilterFields(isZh: boolean): SearchFieldConfig<ArticleSearchParams>[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    ...getExtraKeywordField(isZh),
    { name: "status", label: t("Status", "状态"), type: "select", options: getStatusEnum(isZh) },
    {
      name: "category",
      label: t("Category", "分类"),
      type: "select",
      options: getCategoryOptions(isZh),
    },
    {
      name: "tags",
      label: t("Tags", "标签"),
      type: "combobox",
      multiple: true,
      options: getTagOptions(isZh),
    },
    { name: "views", label: t("Views Range", "浏览量范围"), type: "number-range" },
    { name: "featured", label: t("Featured", "精选"), type: "switch" },
    { name: "publishedAt", label: t("Published Date", "发布日期"), type: "date-range" },
  ];
}

interface MockApiPayload {
  items: ArticleRecord[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
  };
}

function getSortFieldValue(record: ArticleRecord, columnId: string): string | number {
  switch (columnId) {
    case "views":
      return record.views;
    case "publishedAt":
      return record.publishedAt;
    case "title":
      return record.title;
    case "status":
      return record.status;
    case "category":
      return record.category;
    case "author":
      return record.author;
    default:
      return record.id;
  }
}

function isArticleStatus(value: string): value is ArticleStatus {
  return value === "draft" || value === "review" || value === "published" || value === "archived";
}

function isArticleCategory(value: string): value is ArticleCategory {
  return (
    value === "Engineering" ||
    value === "Design System" ||
    value === "Release Notes" ||
    value === "Security" ||
    value === "Guides"
  );
}

function queryMockDataset(
  records: ReadonlyArray<ArticleRecord>,
  params: ProTableRequestParams,
  delayMs: number,
  shouldFail = false,
  isZh = false,
): Promise<MockApiPayload> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (shouldFail) {
        reject(
          new Error(
            isZh
              ? "模拟 CMS API 返回 503 网关超时。"
              : "Simulated 503 Gateway Timeout from mock CMS API.",
          ),
        );

        return;
      }

      const page = isNumber(params.page) ? params.page : 1;
      const pageSize = isNumber(params.pageSize) ? params.pageSize : 10;
      // SAFETY: `useProTableQuery` populates `params.sorting` with a `SortingState` array.
      const sorting = Array.isArray(params.sorting) ? (params.sorting as SortingState) : [];

      const { page: _page, pageSize: _pageSize, sorting: _sorting, ...restSearch } = params;
      void _page;
      void _pageSize;
      void _sorting;

      // SAFETY: Remaining query parameters hold `ArticleSearchParams` filter values.
      const searchValues = restSearch as Partial<ArticleSearchParams>;
      const filterFields = getMockFilterFields(isZh);

      let matched = records.filter((row) =>
        matchesClientSearchValues(row, searchValues, filterFields),
      );

      if (sorting.length > 0) {
        const sort = sorting[0];

        if (sort) {
          matched = [...matched].sort((a, b) => {
            const valA = getSortFieldValue(a, sort.id);
            const valB = getSortFieldValue(b, sort.id);
            let cmp = 0;

            if (isNumber(valA) && isNumber(valB)) {
              cmp = valA - valB;
            } else {
              cmp = String(valA).localeCompare(String(valB));
            }

            return sort.desc ? -cmp : cmp;
          });
        }
      }

      const start = (page - 1) * pageSize;
      const items = matched.slice(start, start + pageSize);

      resolve({
        items,
        meta: {
          total: matched.length,
          page,
          pageSize,
        },
      });
    }, delayMs);
  });
}

interface RowHandlers {
  onEdit?: (row: ArticleRecord) => void;
  onToggleStatus?: (row: ArticleRecord) => void;
  onDuplicate?: (row: ArticleRecord) => void;
  onDelete?: (row: ArticleRecord) => void;
}

function createArticleColumns(
  handlers: RowHandlers = {},
  isZh = false,
): ColumnDef<ArticleRecord>[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);
  const statusEnum = getStatusEnum(isZh);
  const tagOptions = getTagOptions(isZh);

  return [
    {
      accessorKey: "id",
      header: "ID",
      meta: {
        title: "ID",
        copyable: true,
      },
    },
    {
      accessorKey: "title",
      header: t("Title", "标题"),
      meta: {
        title: t("Title", "标题"),
        ellipsis: true,
      },
    },
    {
      accessorKey: "status",
      header: t("Status", "状态"),
      meta: {
        title: t("Status", "状态"),
        align: "center",
        valueEnum: statusEnum,
        renderAsBadge: true,
        search: {
          type: "select",
          order: 2,
          placeholder: t("All statuses", "全部状态"),
          allLabel: t("All statuses", "全部状态"),
        },
      },
    },
    {
      accessorKey: "category",
      header: t("Category", "分类"),
      meta: {
        title: t("Category", "分类"),
        valueEnum: () => fetchCategoryEnum(isZh),
        renderAsBadge: true,
        search: {
          type: "select",
          order: 3,
          placeholder: t("All categories", "全部分类"),
        },
      },
    },
    {
      accessorKey: "tags",
      header: t("Tags", "标签"),
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {row.original.tags.map((tag) => (
            <Badge key={tag} variant="outline" className="text-[11px]">
              {tag}
            </Badge>
          ))}
        </div>
      ),
      meta: {
        title: t("Tags", "标签"),
        search: {
          type: "combobox",
          multiple: true,
          order: 4,
          options: tagOptions,
          placeholder: t("Filter tags...", "筛选标签..."),
        },
      },
    },
    {
      accessorKey: "author",
      header: t("Author", "作者"),
      meta: {
        title: t("Author", "作者"),
      },
    },
    {
      accessorKey: "views",
      header: t("Views", "浏览量"),
      cell: ({ row }) => (
        <span className="font-medium tabular-nums">
          {row.original.views.toLocaleString(isZh ? "zh-CN" : "en-US")}
        </span>
      ),
      meta: {
        title: t("Views", "浏览量"),
        align: "right",
        headerAlign: "center",
        search: {
          type: "number-range",
          order: 5,
          label: t("Views Range", "浏览量范围"),
          min: 0,
          startPlaceholder: t("Min views", "最小浏览量"),
          endPlaceholder: t("Max views", "最大浏览量"),
        },
      },
    },
    {
      accessorKey: "featured",
      header: t("Featured", "精选"),
      cell: ({ row }) =>
        row.original.featured ? (
          <Badge variant="default">
            <StoryText en="Featured" zh="精选" />
          </Badge>
        ) : (
          <span className="text-xs text-muted-foreground">
            <StoryText en="Standard" zh="普通" />
          </span>
        ),
      meta: {
        title: t("Featured", "精选"),
        align: "center",
        search: {
          type: "switch",
          order: 6,
          checkedLabel: t("Featured only", "仅看精选"),
          uncheckedLabel: t("All articles", "全部文章"),
        },
      },
    },
    {
      accessorKey: "publishedAt",
      header: t("Published", "发布时间"),
      cell: ({ row }) => <span className="tabular-nums">{row.original.publishedAt}</span>,
      meta: {
        title: t("Published", "发布时间"),
        search: {
          type: "date-range",
          order: 7,
          label: t("Published Date", "发布日期"),
          valueFormat: "YYYY-MM-DD",
          span: 2,
          shortcuts: [
            {
              text: t("Last 14 days", "最近 14 天"),
              value: () => [dayjs("2026-12-15").subtract(13, "day"), dayjs("2026-12-15")],
            },
            {
              text: t("Last 30 days", "最近 30 天"),
              value: () => [dayjs("2026-12-15").subtract(29, "day"), dayjs("2026-12-15")],
            },
          ],
        },
      },
    },
    {
      id: "actions",
      header: t("Actions", "操作"),
      enableSorting: false,
      enableHiding: false,
      meta: {
        title: t("Actions", "操作"),
        align: "right",
        hideInSetting: true,
        rowActions: {
          overflowStrategy: "count",
          showCount: 2,
          pinnedKeys: ["edit"],
          overflowKeys: (row) => (row.status === "archived" ? ["toggleStatus"] : ["delete"]),
          items: (row) => [
            {
              key: "edit",
              label: t("Edit", "编辑"),
              weight: 10,
              onClick: () => handlers.onEdit?.(row),
            },
            {
              key: "toggleStatus",
              label: row.status === "published" ? t("Archive", "归档") : t("Publish", "发布"),
              weight: 5,
              onClick: () => handlers.onToggleStatus?.(row),
            },
            {
              key: "duplicate",
              label: t("Duplicate", "复制"),
              onClick: () => handlers.onDuplicate?.(row),
            },
            {
              key: "delete",
              label: t("Delete", "删除"),
              danger: true,
              onClick: () => handlers.onDelete?.(row),
            },
          ],
        },
      },
    },
  ];
}

const meta = {
  title: "CMS/ProTable",
  component: ProTable<ArticleRecord, ArticleSearchParams>,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Full-featured CMS table built on `@tanstack/react-table`, [CMS/SearchForm](?path=/docs/cms-searchform--docs), and [CMS/RowActionBar](?path=/docs/cms-rowactionbar--docs), supporting independent `align` and `headerAlign`, pinned column frosted gradients, and global defaults via `ProTableProvider`.\n\n**Toolbar best practice:** display either `actions` (for operational CRUD views) OR `title` (for read/analytics views) in the left toolbar region instead of crowding both together.\n\n**Companion hooks ([useProTableQuery & useColumnSettings](?path=/docs/hooks-useprotablequery-usecolumnsettings--docs)):** `useProTableQuery` orchestrates search/pagination/sorting/refresh (`<ProTable {...query.tableProps} search={{ ...query.search }} />`), while `useColumnSettings` persists column visibility, ordering, pinning, and density.",
      },
    },
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ProTable<ArticleRecord, ArticleSearchParams>>;

export default meta;

type Story = StoryObj<typeof meta>;

interface ArticleFormState {
  title: string;
  status: ArticleStatus;
  category: ArticleCategory;
  author: string;
  featured: boolean;
}

const EMPTY_FORM_STATE: ArticleFormState = {
  title: "",
  status: "draft",
  category: "engineering",
  author: "Alice Chen",
  featured: false,
};

function DefaultMockDemoInner({
  persistSettings = true,
  delayMs = 240,
  locale,
  isZh,
}: {
  persistSettings?: boolean;
  delayMs?: number;
  locale: string;
  isZh: boolean;
}) {
  const text = React.useCallback((en: string, zh: string) => (isZh ? zh : en), [isZh]);
  const initialArticles = React.useMemo(() => getMockArticles(isZh), [isZh]);
  const datasetRef = React.useRef<ArticleRecord[]>(initialArticles);
  const nextIdCounterRef = React.useRef(initialArticles.length + 1);
  const [mutating, setMutating] = React.useState(false);
  const [lastAction, setLastAction] = React.useState<string>("");

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingRow, setEditingRow] = React.useState<ArticleRecord | null>(null);
  const [formState, setFormState] = React.useState<ArticleFormState>(EMPTY_FORM_STATE);

  const statusOptions = React.useMemo(() => getStatusEnum(isZh), [isZh]);
  const categoryOptions = React.useMemo(() => getCategoryOptions(isZh), [isZh]);
  const extraKeywordField = React.useMemo(() => getExtraKeywordField(isZh), [isZh]);

  const tableQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-default", delayMs, locale],
    initialPagination: { page: 1, pageSize: 10 },
    queryFn: (params) => queryMockDataset(datasetRef.current, params, delayMs, false, isZh),
    resultTransform: (res) => ({
      list: res.items,
      total: res.meta.total,
      page: res.meta.page,
      pageSize: res.meta.pageSize,
    }),
  });

  const runMutation = React.useCallback(
    async (action: () => string) => {
      setMutating(true);
      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, delayMs);
      });
      const message = action();
      setMutating(false);
      setLastAction(message);
      tableQuery.refresh();
    },
    [delayMs, tableQuery],
  );

  const openCreateDialog = React.useCallback(() => {
    setEditingRow(null);
    setFormState(EMPTY_FORM_STATE);
    setDialogOpen(true);
  }, []);

  const openEditDialog = React.useCallback((row: ArticleRecord) => {
    setEditingRow(row);
    setFormState({
      title: row.title,
      status: row.status,
      category: row.category,
      author: row.author,
      featured: row.featured,
    });
    setDialogOpen(true);
  }, []);

  const handleSaveForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = formState.title.trim();

    if (!trimmedTitle) return;

    setDialogOpen(false);

    if (editingRow) {
      await runMutation(() => {
        datasetRef.current = datasetRef.current.map((item) =>
          item.id === editingRow.id
            ? {
                ...item,
                title: trimmedTitle,
                status: formState.status,
                category: formState.category,
                author: formState.author.trim() || item.author,
                featured: formState.featured,
              }
            : item,
        );

        return text(
          `Updated ${editingRow.id} via mock API`,
          `已通过模拟 API 更新 ${editingRow.id}`,
        );
      });

      return;
    }

    await runMutation(() => {
      const nextNum = nextIdCounterRef.current;
      nextIdCounterRef.current += 1;

      const created: ArticleRecord = {
        id: `ART-${String(1000 + nextNum)}`,
        title: trimmedTitle,
        slug: `${formState.category}-article-${nextNum}`,
        status: formState.status,
        category: formState.category,
        tags: ["react-19", "registry"],
        author: formState.author.trim() || "Alice Chen",
        views: 1,
        featured: formState.featured,
        publishedAt: dayjs("2026-12-15").format("YYYY-MM-DD"),
        summary: text(
          `Created via dialog form (#${nextNum}).`,
          `通过弹窗表单创建（#${nextNum}）。`,
        ),
      };

      datasetRef.current = [created, ...datasetRef.current];

      return text(`Created ${created.id} via mock API`, `已通过模拟 API 创建 ${created.id}`);
    });
  };

  const columns = React.useMemo(
    () =>
      createArticleColumns(
        {
          onEdit: openEditDialog,
          onToggleStatus: (row) => {
            void runMutation(() => {
              const nextStatus: ArticleStatus =
                row.status === "published" ? "archived" : "published";

              datasetRef.current = datasetRef.current.map((item) =>
                item.id === row.id ? { ...item, status: nextStatus } : item,
              );

              return isZh
                ? `${nextStatus === "published" ? "已发布" : "已归档"} ${row.id}`
                : `${nextStatus === "published" ? "Published" : "Archived"} ${row.id}`;
            });
          },
          onDuplicate: (row) => {
            void runMutation(() => {
              const nextNum = nextIdCounterRef.current;
              nextIdCounterRef.current += 1;

              const copy: ArticleRecord = {
                ...row,
                id: `ART-${String(1000 + nextNum)}`,
                title: isZh ? `${row.title}（副本）` : `${row.title} (Copy)`,
                status: "draft",
              };

              datasetRef.current = [copy, ...datasetRef.current];

              return isZh
                ? `已将 ${row.id} 复制为 ${copy.id}`
                : `Duplicated ${row.id} as ${copy.id}`;
            });
          },
          onDelete: (row) => {
            void runMutation(() => {
              datasetRef.current = datasetRef.current.filter((item) => item.id !== row.id);

              return isZh ? `已通过操作栏删除 ${row.id}` : `Deleted ${row.id} via RowActionBar`;
            });
          },
        },
        isZh,
      ),
    [isZh, openEditDialog, runMutation],
  );

  return (
    <div className="space-y-3">
      <ProTable<ArticleRecord, ArticleSearchParams>
        columns={columns}
        getRowId={(row) => row.id}
        enableRowSelection
        columnSettingKey={persistSettings ? "storybook-cms-articles-default" : undefined}
        {...tableQuery.tableProps}
        loading={[tableQuery.loading, mutating]}
        search={{
          fields: extraKeywordField,
          ...tableQuery.search,
        }}
        actions={
          <Button type="button" size="sm" disabled={mutating} onClick={openCreateDialog}>
            <PlusIcon data-icon="inline-start" aria-hidden="true" />
            <span>
              <StoryText en="New Article" zh="新建文章" />
            </span>
          </Button>
        }
        selectionActions={({ selectedRows, clearSelection }) => (
          <>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                setLastAction(
                  text(
                    `Exported ${selectedRows.length} article(s)`,
                    `已导出 ${selectedRows.length} 篇文章`,
                  ),
                );
              }}
            >
              <DownloadIcon data-icon="inline-start" aria-hidden="true" />
              <span>
                <StoryText en="Export CSV" zh="导出 CSV" />
              </span>
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="xs"
              disabled={mutating}
              onClick={() => {
                const ids = new Set(selectedRows.map((item) => item.id));
                void runMutation(() => {
                  datasetRef.current = datasetRef.current.filter((item) => !ids.has(item.id));
                  clearSelection();

                  return text(
                    `Deleted ${ids.size} article(s) via mock API`,
                    `已通过模拟 API 删除 ${ids.size} 篇文章`,
                  );
                });
              }}
            >
              <Trash2Icon data-icon="inline-start" aria-hidden="true" />
              <span>
                <StoryText en="Delete" zh="删除" />
              </span>
            </Button>
          </>
        )}
      />

      {lastAction && (
        <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          <StoryText en="Last action:" zh="最近操作：" />{" "}
          <span className="font-medium text-foreground">{lastAction}</span>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingRow
                ? text(`Edit ${editingRow.id}`, `编辑 ${editingRow.id}`)
                : text("New Article", "新建文章")}
            </DialogTitle>
            <DialogDescription>
              {editingRow
                ? text(
                    "Update the article details and submit to persist changes via the mock API.",
                    "更新文章详情并提交，以通过模拟 API 保存更改。",
                  )
                : text(
                    "Create a new CMS article record and refresh the table via the mock API.",
                    "创建新的 CMS 文章记录并通过模拟 API 刷新表格。",
                  )}
            </DialogDescription>
          </DialogHeader>

          <form
            id="article-dialog-form"
            onSubmit={(e) => void handleSaveForm(e)}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="article-title-input">
                <StoryText en="Title" zh="标题" />
              </Label>
              <Input
                id="article-title-input"
                clearable
                required
                placeholder={text("Enter article title...", "输入文章标题...")}
                value={formState.title}
                onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
                onClear={() => setFormState((prev) => ({ ...prev, title: "" }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label id="article-status-label">
                  <StoryText en="Status" zh="状态" />
                </Label>
                <Select
                  items={statusOptions.map((opt) => ({ value: opt.value, label: opt.label }))}
                  value={formState.status}
                  onValueChange={(value) => {
                    if (value && isArticleStatus(value)) {
                      setFormState((prev) => ({ ...prev, status: value }));
                    }
                  }}
                >
                  <SelectTrigger aria-labelledby="article-status-label" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {statusOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label id="article-category-label">
                  <StoryText en="Category" zh="分类" />
                </Label>
                <Select
                  items={categoryOptions.map((opt) => ({ value: opt.value, label: opt.label }))}
                  value={formState.category}
                  onValueChange={(value) => {
                    if (value && isArticleCategory(value)) {
                      setFormState((prev) => ({ ...prev, category: value }));
                    }
                  }}
                >
                  <SelectTrigger aria-labelledby="article-category-label" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {categoryOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="article-author-input">
                <StoryText en="Author" zh="作者" />
              </Label>
              <Input
                id="article-author-input"
                clearable
                placeholder={text("Author name", "作者姓名")}
                value={formState.author}
                onChange={(e) => setFormState((prev) => ({ ...prev, author: e.target.value }))}
                onClear={() => setFormState((prev) => ({ ...prev, author: "" }))}
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
              <span className="font-medium">
                <StoryText en="Feature on homepage" zh="在首页精选展示" />
              </span>
              <Switch
                checked={formState.featured}
                onCheckedChange={(checked) =>
                  setFormState((prev) => ({ ...prev, featured: checked }))
                }
              />
            </label>
          </form>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
              <StoryText en="Cancel" zh="取消" />
            </Button>
            <Button type="submit" form="article-dialog-form">
              {editingRow ? text("Save changes", "保存更改") : text("Create article", "创建文章")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DefaultMockDemo({
  persistSettings = true,
  delayMs = 240,
}: {
  persistSettings?: boolean;
  delayMs?: number;
}) {
  const { locale, isZh } = useStoryLocale();

  return (
    <DefaultMockDemoInner
      key={locale}
      persistSettings={persistSettings}
      delayMs={delayMs}
      locale={locale}
      isZh={isZh}
    />
  );
}

export const Default: Story = {
  args: {
    columns: [],
    data: [],
  },
  render: () => <DefaultMockDemo />,
};

function ServerSideMockDemo() {
  const { locale, isZh, text } = useStoryLocale();
  const [simulateError, setSimulateError] = React.useState(false);
  const simulateErrorRef = React.useRef(simulateError);
  simulateErrorRef.current = simulateError;

  const articles = React.useMemo(() => getMockArticles(isZh), [isZh]);
  const columns = React.useMemo(() => createArticleColumns({}, isZh), [isZh]);
  const extraKeywordField = React.useMemo(() => getExtraKeywordField(isZh), [isZh]);

  const tableQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-server", simulateError, locale],
    initialPagination: { page: 1, pageSize: 8 },
    queryFn: (params) => queryMockDataset(articles, params, 300, simulateErrorRef.current, isZh),
    resultTransform: (res) => ({
      list: res.items,
      total: res.meta.total,
      page: res.meta.page,
      pageSize: res.meta.pageSize,
    }),
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
        <span className="text-muted-foreground">
          <StoryText en="Powered by" zh="由" />{" "}
          <code className="font-mono text-foreground">useProTableQuery</code>{" "}
          <StoryText
            en="(300ms async mock API · toggle error off and click Retry to recover)"
            zh="驱动（300ms 异步模拟 API · 关闭错误开关并点击重试即可恢复）"
          />
        </span>
        <label className="flex cursor-pointer items-center gap-2 font-medium text-foreground">
          <Switch
            checked={simulateError}
            onCheckedChange={(checked) => setSimulateError(checked)}
          />
          <span>
            <StoryText en="Simulate API error" zh="模拟 API 错误" />
          </span>
        </label>
      </div>

      <ProTable<ArticleRecord, ArticleSearchParams>
        key={locale}
        title={text("Server-Side Mock Query", "服务端模拟查询")}
        description={text(
          "Title-only left toolbar · sorting, pagination, refresh, and SearchForm run against mock API",
          "仅标题的左侧工具栏 · 排序、分页、刷新与搜索表单均基于模拟 API 运行",
        )}
        columns={columns}
        getRowId={(row) => row.id}
        enableRowSelection
        {...tableQuery.tableProps}
        search={{
          fields: extraKeywordField,
          ...tableQuery.search,
        }}
      />
    </div>
  );
}

export const ServerSideMock: Story = {
  args: {
    columns: [],
    data: [],
  },
  render: () => <ServerSideMockDemo />,
};

function ExpandableAndPinnedDemo() {
  const { locale, isZh, text } = useStoryLocale();
  const articles = React.useMemo(() => getMockArticles(isZh), [isZh]);
  const columns = React.useMemo(() => createArticleColumns({}, isZh), [isZh]);
  const extraKeywordField = React.useMemo(() => getExtraKeywordField(isZh), [isZh]);

  const tableQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-pinned", locale],
    initialPagination: { page: 1, pageSize: 15 },
    queryFn: (params) => queryMockDataset(articles, params, 200, false, isZh),
    resultTransform: (res) => ({
      list: res.items,
      total: res.meta.total,
      page: res.meta.page,
      pageSize: res.meta.pageSize,
    }),
  });

  return (
    <ProTableProvider
      config={{
        density: "compact",
        pageSizeOptions: [8, 15, 30],
      }}
    >
      <ProTable<ArticleRecord, ArticleSearchParams>
        key={locale}
        title={text(
          "Sticky Header, Pinned Columns & Expandable Details",
          "吸顶表头、固定列与可展开详情",
        )}
        description={text(
          "Scroll horizontally to reveal subtle edge dividers and elevation shadows on pinned ID & Actions",
          "横向滚动可在固定的 ID 与操作列边缘显示细微分隔线与阴影层级",
        )}
        columns={columns}
        getRowId={(row) => row.id}
        maxHeight={380}
        columnSettings={{
          columnVisibility: {},
          columnOrder: [],
          columnPinning: { left: ["id"], right: ["actions"] },
        }}
        {...tableQuery.tableProps}
        search={{
          fields: extraKeywordField,
          defaultVisible: false,
          ...tableQuery.search,
        }}
        renderSubComponent={({ row }) => (
          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div className="min-w-0">
              <div className="font-medium text-muted-foreground">
                <StoryText en="Slug" zh="标识" />
              </div>
              <div className="mt-0.5 font-mono break-words text-foreground">
                {row.original.slug}
              </div>
            </div>
            <div className="min-w-0">
              <div className="font-medium text-muted-foreground">
                <StoryText en="Author" zh="作者" />
              </div>
              <div className="mt-0.5 break-words text-foreground">{row.original.author}</div>
            </div>
            <div className="min-w-0">
              <div className="font-medium text-muted-foreground">
                <StoryText en="Summary" zh="摘要" />
              </div>
              <div className="mt-0.5 break-words text-foreground">{row.original.summary}</div>
            </div>
          </div>
        )}
      />
    </ProTableProvider>
  );
}

export const ExpandableAndPinned: Story = {
  args: {
    columns: [],
    data: [],
  },
  render: () => <ExpandableAndPinnedDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await waitFor(
      async () => {
        await expect(canvas.getByText("ART-1001")).toBeVisible();
      },
      { timeout: 3000 },
    );

    const expandButtons = canvas.getAllByRole("button", { name: "Expand row" });
    await userEvent.click(expandButtons[0]!);

    const expandedContent = canvasElement.querySelector<HTMLElement>(
      '[data-slot="pro-table-expanded-content"]',
    );

    const tableContainer = canvasElement.querySelector<HTMLElement>(
      '[data-slot="table-container"]',
    );

    await expect(expandedContent).not.toBeNull();
    await expect(tableContainer).not.toBeNull();
    await expect(expandedContent!).toBeVisible();

    const expandedRect = expandedContent!.getBoundingClientRect();
    const containerRect = tableContainer!.getBoundingClientRect();
    await expect(expandedRect.left).toBeGreaterThanOrEqual(containerRect.left - 1);
    await expect(expandedRect.right).toBeLessThanOrEqual(containerRect.right + 1);
    await expect(expandedContent!.scrollWidth).toBeLessThanOrEqual(
      expandedContent!.clientWidth + 1,
    );
  },
};

function LoadingStatesInteractiveDemo() {
  const { locale, isZh, text } = useStoryLocale();
  const [forceSkeleton, setForceSkeleton] = React.useState(false);
  const articles = React.useMemo(() => getMockArticles(isZh), [isZh]);
  const columns = React.useMemo(() => createArticleColumns({}, isZh).slice(0, 5), [isZh]);
  const extraKeywordField = React.useMemo(() => getExtraKeywordField(isZh), [isZh]);

  const loadingQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-loading-demo", locale],
    initialPagination: { page: 1, pageSize: 5 },
    queryFn: (params) => queryMockDataset(articles, params, 700, false, isZh),
    resultTransform: (res) => ({
      list: res.items,
      total: res.meta.total,
      page: res.meta.page,
      pageSize: res.meta.pageSize,
    }),
  });

  const emptyQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-empty-reset-demo", locale],
    initialParams: { keyword: "non-existent-slug" },
    initialPagination: { page: 1, pageSize: 5 },
    queryFn: (params) => queryMockDataset(articles, params, 220, false, isZh),
    resultTransform: (res) => ({
      list: res.items,
      total: res.meta.total,
      page: res.meta.page,
      pageSize: res.meta.pageSize,
    }),
  });

  const [shouldFail, setShouldFail] = React.useState(true);
  const shouldFailRef = React.useRef(shouldFail);
  shouldFailRef.current = shouldFail;

  const errorQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-error-retry-demo", locale],
    initialPagination: { page: 1, pageSize: 5 },
    queryFn: (params) => queryMockDataset(articles, params, 240, shouldFailRef.current, isZh),
    resultTransform: (res) => ({
      list: res.items,
      total: res.meta.total,
      page: res.meta.page,
      pageSize: res.meta.pageSize,
    }),
  });

  return (
    <div key={locale} className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
          <span className="text-muted-foreground">
            <StoryText
              en="Trigger a 700ms request or toggle initial skeleton preview:"
              zh="触发 700ms 请求或切换初始骨架屏预览："
            />
          </span>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={loadingQuery.loading}
              onClick={loadingQuery.refresh}
            >
              <RefreshCwIcon data-icon="inline-start" aria-hidden="true" />
              <span>
                <StoryText en="Reload (700ms)" zh="重新加载（700ms）" />
              </span>
            </Button>
            <label className="flex cursor-pointer items-center gap-2 text-foreground">
              <Switch checked={forceSkeleton} onCheckedChange={setForceSkeleton} />
              <span>
                <StoryText en="Preview initial skeleton" zh="预览初始骨架屏" />
              </span>
            </label>
          </div>
        </div>
        <ProTable<ArticleRecord, ArticleSearchParams>
          title={text("1. Skeleton & Element Plus Loading Overlay", "1. 骨架屏与加载遮罩")}
          columns={columns}
          getRowId={(row) => row.id}
          {...loadingQuery.tableProps}
          data={forceSkeleton ? [] : loadingQuery.data}
          loading={forceSkeleton || loadingQuery.loading}
          loadingText={text("Fetching latest articles...", "正在获取最新文章...")}
          search={false}
        />
      </div>

      <ProTable<ArticleRecord, ArticleSearchParams>
        title={text(
          "2. Empty Filtered → Reset Filters (Real Mock Fetch)",
          "2. 筛选结果为空 → 重置筛选（真实模拟请求）",
        )}
        description={text(
          "Starts with an unmatched keyword; clicking Reset filters clears params and loads real mock rows",
          "初始使用无匹配关键词；点击重置筛选将清空参数并加载真实模拟行",
        )}
        columns={columns}
        getRowId={(row) => row.id}
        {...emptyQuery.tableProps}
        search={{
          fields: extraKeywordField,
          ...emptyQuery.search,
          onReset: () => {
            emptyQuery.setParams({});
          },
        }}
      />

      <div className="space-y-2">
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
          <span className="text-muted-foreground">
            <StoryText
              en="First load fails; click Retry inside the table or re-trigger an API error here:"
              zh="首次加载失败；点击表格内的重试或在右侧重新触发 API 错误："
            />
          </span>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => {
              shouldFailRef.current = true;
              setShouldFail(true);
              errorQuery.refresh();
            }}
          >
            <StoryText en="Trigger Error Again" zh="再次触发错误" />
          </Button>
        </div>
        <ProTable<ArticleRecord, ArticleSearchParams>
          title={text(
            "3. API Error → Retry Recovery (Real Mock Fetch)",
            "3. API 错误 → 重试恢复（真实模拟请求）",
          )}
          columns={columns}
          getRowId={(row) => row.id}
          {...errorQuery.tableProps}
          onRefresh={() => {
            shouldFailRef.current = false;
            setShouldFail(false);
            errorQuery.refresh();
          }}
          search={false}
        />
      </div>
    </div>
  );
}

export const LoadingAndEmptyStates: Story = {
  args: {
    columns: [],
    data: [],
  },
  render: () => <LoadingStatesInteractiveDemo />,
};

function HeaderAlignmentDemo() {
  const { locale, isZh, text } = useStoryLocale();
  const articles = React.useMemo(() => getMockArticles(isZh).slice(0, 6), [isZh]);
  const statusEnum = React.useMemo(() => getStatusEnum(isZh), [isZh]);

  const alignmentColumns = React.useMemo<ColumnDef<ArticleRecord>[]>(
    () => [
      {
        accessorKey: "id",
        header: "ID",
        meta: { title: "ID", copyable: true },
      },
      {
        accessorKey: "title",
        header: text("Title", "标题"),
        meta: { title: text("Title", "标题"), ellipsis: true },
      },
      {
        accessorKey: "status",
        header: text("Status", "状态"),
        meta: {
          title: text("Status", "状态"),
          valueEnum: statusEnum,
          renderAsBadge: true,
        },
      },
      {
        accessorKey: "views",
        header: text(
          "Views (cell right, header inherited center)",
          "浏览量（单元格右对齐，表头继承居中）",
        ),
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">
            {row.original.views.toLocaleString(isZh ? "zh-CN" : "en-US")}
          </span>
        ),
        meta: {
          title: text("Views", "浏览量"),
          align: "right",
        },
      },
      {
        accessorKey: "publishedAt",
        header: text("Published (both right)", "发布时间（均右对齐）"),
        cell: ({ row }) => <span className="tabular-nums">{row.original.publishedAt}</span>,
        meta: {
          title: text("Published", "发布时间"),
          align: "right",
          headerAlign: "right",
        },
      },
    ],
    [isZh, statusEnum, text],
  );

  return (
    <ProTable<ArticleRecord, ArticleSearchParams>
      key={locale}
      title={text(
        "Table-Level Header Alignment (headerAlign='center')",
        "表格级表头对齐（headerAlign='center'）",
      )}
      description={text(
        "Table headerAlign='center' centers all headers unless overridden by column meta.headerAlign, while cell align remains independent",
        "表格 headerAlign='center' 使所有表头居中（除非被列 meta.headerAlign 覆盖），同时单元格 align 保持独立",
      )}
      columns={alignmentColumns}
      data={articles}
      getRowId={(row) => row.id}
      headerAlign="center"
      search={false}
      pagination={false}
    />
  );
}

export const HeaderAlignment: Story = {
  args: {
    columns: [],
    data: [],
  },
  render: () => <HeaderAlignmentDemo />,
};

export const Interactive: Story = {
  args: {
    columns: [],
    data: [],
  },
  render: () => <DefaultMockDemo persistSettings={false} delayMs={30} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    // 1. Initial async load: shows first 10 of 36 mock rows & direct click-to-copy cell (no copy icon)
    await waitFor(
      async () => {
        await expect(canvas.getByText(/Showing 1-10 of 36/)).toBeVisible();
      },
      { timeout: 3000 },
    );
    const copyIdBtn = canvas.getByRole("button", { name: /ART-1001 \(Click to copy\)/i });
    await expect(copyIdBtn).toBeVisible();
    await userEvent.click(copyIdBtn);

    // 1b. Independent headerAlign vs align verification:
    // - Views has headerAlign="center" and align="right"
    // - Status omits headerAlign and falls back to align="center" for both header and cell
    const headerRow = canvas.getAllByRole("row")[0]!;
    const headerCells = within(headerRow).getAllByRole("columnheader");
    const viewsSortBtn = canvas.getByRole("button", { name: "Views" });
    const viewsTh = viewsSortBtn.closest("th")!;
    const viewsColIdx = headerCells.indexOf(viewsTh);
    await expect(viewsTh).toHaveClass("text-center");
    await expect(viewsSortBtn).toHaveClass("justify-center");

    const statusSortBtn = canvas.getByRole("button", { name: "Status" });
    const statusTh = statusSortBtn.closest("th")!;
    const statusColIdx = headerCells.indexOf(statusTh);
    await expect(statusTh).toHaveClass("text-center");

    const firstBodyRow = canvas.getAllByRole("row")[1]!;
    const firstBodyCells = within(firstBodyRow).getAllByRole("cell");
    await expect(firstBodyCells[viewsColIdx]!).toHaveClass("text-right");
    await expect(firstBodyCells[statusColIdx]!).toHaveClass("text-center");

    // 2. Create Article via Dialog form + mock API refresh (36 -> 37 rows)
    await userEvent.click(canvas.getByRole("button", { name: /New Article/i }));
    let dialog: HTMLElement;
    await waitFor(
      async () => {
        dialog = body.getByRole("dialog");
        await expect(dialog).toBeVisible();
      },
      { timeout: 3000 },
    );

    const titleInput = within(dialog!).getByLabelText("Title");
    await userEvent.type(titleInput, "Storybook Created Entry");
    await userEvent.click(within(dialog!).getByRole("button", { name: /Create article/i }));

    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
        await expect(canvas.getByText(/Showing 1-10 of 37/)).toBeVisible();
      },
      { timeout: 3000 },
    );

    // 3. RowActionBar overflow menu deletes the newly created article (37 -> 36 rows)
    const moreActionButtons = canvas.getAllByRole("button", { name: "More actions" });
    await userEvent.click(moreActionButtons[0]!);
    let actionMenu: HTMLElement;
    await waitFor(
      async () => {
        actionMenu = body.getByRole("menu");
        await expect(actionMenu).toBeVisible();
      },
      { timeout: 3000 },
    );
    await userEvent.click(within(actionMenu!).getByRole("menuitem", { name: "Delete" }));
    await waitFor(
      async () => {
        await expect(body.queryByRole("menu")).not.toBeInTheDocument();
        await expect(canvas.getByText(/Showing 1-10 of 36/)).toBeVisible();
      },
      { timeout: 3000 },
    );

    // 4. Refresh button executes real mock request and keeps data synced
    await userEvent.click(canvas.getByRole("button", { name: "Refresh" }));
    await waitFor(
      async () => {
        await expect(canvas.getByText("ART-1001")).toBeVisible();
      },
      { timeout: 3000 },
    );

    // 5. SearchForm integration: filter by keyword + expand + switch + reset
    const keywordInput = canvas.getByLabelText("Keyword");
    await userEvent.type(keywordInput, "Elena Vance");
    const searchBtn = canvas.getByRole("button", { name: /^Search$/i });
    await userEvent.click(searchBtn);

    await waitFor(
      async () => {
        await expect(canvas.getByText(/Showing 1-6 of 6/)).toBeVisible();
      },
      { timeout: 3000 },
    );
    await expect(canvas.queryByText("ART-1001")).not.toBeInTheDocument();

    const expandBtn = canvas.getByRole("button", { name: /Expand/i });
    await userEvent.click(expandBtn);
    const featuredSwitch = canvas.getByRole("switch", { name: "Featured" });
    await userEvent.click(featuredSwitch);
    await userEvent.click(searchBtn);

    await waitFor(
      async () => {
        await expect(canvas.getByText(/Showing 1-3 of 3/)).toBeVisible();
      },
      { timeout: 3000 },
    );

    const resetBtn = canvas.getByRole("button", { name: /^Reset$/i });
    await userEvent.click(resetBtn);
    await waitFor(
      async () => {
        await expect(canvas.getByText(/Showing 1-10 of 36/)).toBeVisible();
      },
      { timeout: 3000 },
    );

    // 6. Row selection shows Selection Action Bar & Clear clears it
    const rowCheckboxes = canvas.getAllByRole("checkbox", { name: "Select row" });
    await userEvent.click(rowCheckboxes[0]!);
    await userEvent.click(rowCheckboxes[1]!);
    await expect(canvas.getByText("2 rows selected")).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: /Clear selection/i }));
    await expect(canvas.queryByText("2 rows selected")).not.toBeInTheDocument();

    // 7. Column Settings popover: check no overflow, test Select-All uncheck/re-check, single toggle & Reset
    await userEvent.click(canvas.getByRole("button", { name: "Column settings" }));

    let popover: HTMLElement;
    await waitFor(
      async () => {
        popover = body.getByRole("dialog");
        await expect(popover).toBeVisible();
      },
      { timeout: 3000 },
    );

    const viewport = popover!.querySelector('[data-slot="scroll-area-viewport"]');
    await expect(viewport).not.toBeNull();
    const popoverRect = popover!.getBoundingClientRect();
    const viewportRect = viewport!.getBoundingClientRect();
    await expect(viewportRect.bottom).toBeLessThanOrEqual(popoverRect.bottom + 1);

    const selectAllCheckbox = within(popover!).getByRole("checkbox", { name: "All columns" });
    await userEvent.click(selectAllCheckbox);
    await expect(canvas.queryByRole("button", { name: "Author" })).not.toBeInTheDocument();
    await expect(canvas.queryByRole("button", { name: "ID" })).not.toBeInTheDocument();

    await userEvent.click(selectAllCheckbox);
    await expect(canvas.getByRole("button", { name: "Author" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "ID" })).toBeVisible();

    const authorToggle = within(popover!).getByRole("checkbox", { name: "Author" });
    await userEvent.click(authorToggle);
    await expect(canvas.queryByRole("button", { name: "Author" })).not.toBeInTheDocument();

    await userEvent.click(within(popover!).getByRole("button", { name: "Reset" }));
    await expect(canvas.getByRole("button", { name: "Author" })).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await waitFor(
      async () => {
        await expect(body.queryByRole("dialog")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    // 8. Density switcher closes automatically and updates data-density attribute
    await userEvent.click(canvas.getByRole("button", { name: "Density" }));
    let menu: HTMLElement;
    await waitFor(
      async () => {
        menu = body.getByRole("menu");
        await expect(menu).toBeVisible();
      },
      { timeout: 3000 },
    );
    await userEvent.click(within(menu!).getByRole("menuitemradio", { name: "Compact" }));
    await waitFor(
      async () => {
        await expect(body.queryByRole("menu")).not.toBeInTheDocument();
      },
      { timeout: 3000 },
    );
    const proTableRoot = canvasElement.querySelector('[data-slot="pro-table"]');
    await expect(proTableRoot).toHaveAttribute("data-density", "compact");

    // 9. Search toggle hides and reveals SearchForm
    await userEvent.click(canvas.getByRole("button", { name: "Hide search" }));
    await expect(canvas.queryByLabelText("Keyword")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Show search" }));
    await expect(canvas.getByLabelText("Keyword")).toBeVisible();

    // 10. Jolio UI Pagination navigates to page 2 via numbered page link
    await userEvent.click(canvas.getByRole("button", { name: "2" }));
    await waitFor(
      async () => {
        await expect(canvas.getByText(/Showing 11-20 of 36/)).toBeVisible();
      },
      { timeout: 3000 },
    );
    await expect(canvas.getByRole("button", { name: "2" })).toHaveAttribute("aria-current", "page");
    await waitFor(
      async () => {
        await expect(
          canvasElement.ownerDocument.querySelector('[data-slot="tooltip-content"]'),
        ).toBeNull();
      },
      { timeout: 3000 },
    );
  },
};
