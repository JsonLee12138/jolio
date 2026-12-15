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

const STATUS_ENUM: ProTableEnumOption[] = [
  { label: "Published", value: "published", badgeVariant: "default" },
  { label: "In Review", value: "review", badgeVariant: "secondary" },
  { label: "Draft", value: "draft", badgeVariant: "outline" },
  { label: "Archived", value: "archived", badgeVariant: "destructive" },
];

const CATEGORY_OPTIONS: ProTableEnumOption[] = [
  { label: "Engineering", value: "engineering", badgeVariant: "secondary" },
  { label: "Design System", value: "design", badgeVariant: "outline" },
  { label: "Release Notes", value: "release", badgeVariant: "default" },
  { label: "Security", value: "security", badgeVariant: "destructive" },
  { label: "Guides", value: "guide", badgeVariant: "secondary" },
];

const TAG_OPTIONS: ProTableEnumOption[] = [
  { label: "React 19", value: "react-19" },
  { label: "Base UI", value: "base-ui" },
  { label: "Tailwind v4", value: "tailwind-v4" },
  { label: "Accessibility", value: "a11y" },
  { label: "Performance", value: "perf" },
  { label: "Registry", value: "registry" },
];

function fetchCategoryEnum(): Promise<ProTableEnumOption[]> {
  return new Promise((resolve) => {
    window.setTimeout(() => resolve(CATEGORY_OPTIONS), 60);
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

const MOCK_ARTICLES: ArticleRecord[] = Array.from({ length: 36 }, (_, index) => {
  const num = index + 1;
  const titleBase = TITLE_TEMPLATES[index % TITLE_TEMPLATES.length] ?? "Untitled Article";
  const status = STATUSES[index % STATUSES.length] ?? "published";
  const category = CATEGORIES[index % CATEGORIES.length] ?? "engineering";
  const author = AUTHORS[index % AUTHORS.length] ?? "Alice Chen";
  const tags = TAG_COMBOS[index % TAG_COMBOS.length] ?? ["react-19"];
  const views = 180 + ((index * 317) % 4800);
  const featured = index % 4 === 0;
  const publishedAt = dayjs("2026-12-15").subtract(index * 2, "day").format("YYYY-MM-DD");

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
    summary: `Operational guide #${num} covering ${category} standards, authored by ${author} for the Jolio CMS registry.`,
  };
});

const EXTRA_KEYWORD_FIELD: SearchFieldConfig<ArticleSearchParams>[] = [
  {
    name: "keyword",
    label: "Keyword",
    type: "input",
    order: 1,
    placeholder: "Search ID, title, or author...",
    tooltip: "Matches across ID, title, slug, author, and summary via mock API.",
  },
];

const MOCK_FILTER_FIELDS: SearchFieldConfig<ArticleSearchParams>[] = [
  ...EXTRA_KEYWORD_FIELD,
  { name: "status", label: "Status", type: "select", options: STATUS_ENUM },
  { name: "category", label: "Category", type: "select", options: CATEGORY_OPTIONS },
  { name: "tags", label: "Tags", type: "combobox", multiple: true, options: TAG_OPTIONS },
  { name: "views", label: "Views Range", type: "number-range" },
  { name: "featured", label: "Featured", type: "switch" },
  { name: "publishedAt", label: "Published Date", type: "date-range" },
];

interface MockApiPayload {
  items: ArticleRecord[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
  };
}

function queryMockDataset(
  records: ReadonlyArray<ArticleRecord>,
  params: Record<string, unknown>,
  delayMs: number,
  shouldFail = false,
): Promise<MockApiPayload> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (shouldFail) {
        reject(new Error("Simulated 503 Gateway Timeout from mock CMS API."));
        return;
      }

      const page = typeof params.page === "number" ? params.page : 1;
      const pageSize = typeof params.pageSize === "number" ? params.pageSize : 10;
      const sorting = Array.isArray(params.sorting) ? (params.sorting as SortingState) : [];

      const searchValues = { ...params } as Partial<ArticleSearchParams>;
      delete (searchValues as Record<string, unknown>).page;
      delete (searchValues as Record<string, unknown>).pageSize;
      delete (searchValues as Record<string, unknown>).sorting;

      let matched = records.filter((row) =>
        matchesClientSearchValues(row, searchValues, MOCK_FILTER_FIELDS),
      );

      if (sorting.length > 0) {
        const sort = sorting[0];
        if (sort) {
          matched = [...matched].sort((a, b) => {
            const valA = a[sort.id as keyof ArticleRecord];
            const valB = b[sort.id as keyof ArticleRecord];
            let cmp = 0;
            if (typeof valA === "number" && typeof valB === "number") {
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

function createArticleColumns(handlers: RowHandlers = {}): ColumnDef<ArticleRecord>[] {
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
      header: "Title",
      meta: {
        title: "Title",
        ellipsis: true,
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      meta: {
        title: "Status",
        align: "center",
        valueEnum: STATUS_ENUM,
        renderAsBadge: true,
        search: {
          type: "select",
          order: 2,
          placeholder: "All statuses",
          allLabel: "All statuses",
        },
      },
    },
    {
      accessorKey: "category",
      header: "Category",
      meta: {
        title: "Category",
        valueEnum: fetchCategoryEnum,
        renderAsBadge: true,
        search: {
          type: "select",
          order: 3,
          placeholder: "All categories",
        },
      },
    },
    {
      accessorKey: "tags",
      header: "Tags",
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
        title: "Tags",
        search: {
          type: "combobox",
          multiple: true,
          order: 4,
          options: TAG_OPTIONS,
          placeholder: "Filter tags...",
        },
      },
    },
    {
      accessorKey: "author",
      header: "Author",
      meta: {
        title: "Author",
      },
    },
    {
      accessorKey: "views",
      header: "Views",
      cell: ({ row }) => (
        <span className="font-medium tabular-nums">
          {row.original.views.toLocaleString("en-US")}
        </span>
      ),
      meta: {
        title: "Views",
        align: "right",
        headerAlign: "center",
        search: {
          type: "number-range",
          order: 5,
          label: "Views Range",
          min: 0,
          startPlaceholder: "Min views",
          endPlaceholder: "Max views",
        },
      },
    },
    {
      accessorKey: "featured",
      header: "Featured",
      cell: ({ row }) =>
        row.original.featured ? (
          <Badge variant="default">Featured</Badge>
        ) : (
          <span className="text-xs text-muted-foreground">Standard</span>
        ),
      meta: {
        title: "Featured",
        align: "center",
        search: {
          type: "switch",
          order: 6,
          checkedLabel: "Featured only",
          uncheckedLabel: "All articles",
        },
      },
    },
    {
      accessorKey: "publishedAt",
      header: "Published",
      cell: ({ row }) => <span className="tabular-nums">{row.original.publishedAt}</span>,
      meta: {
        title: "Published",
        search: {
          type: "date-range",
          order: 7,
          label: "Published Date",
          valueFormat: "YYYY-MM-DD",
          span: 2,
          shortcuts: [
            {
              text: "Last 14 days",
              value: () => [dayjs("2026-12-15").subtract(13, "day"), dayjs("2026-12-15")],
            },
            {
              text: "Last 30 days",
              value: () => [dayjs("2026-12-15").subtract(29, "day"), dayjs("2026-12-15")],
            },
          ],
        },
      },
    },
    {
      id: "actions",
      header: "Actions",
      enableSorting: false,
      enableHiding: false,
      meta: {
        title: "Actions",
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
              label: "Edit",
              weight: 10,
              onClick: () => handlers.onEdit?.(row),
            },
            {
              key: "toggleStatus",
              label: row.status === "published" ? "Archive" : "Publish",
              weight: 5,
              onClick: () => handlers.onToggleStatus?.(row),
            },
            {
              key: "duplicate",
              label: "Duplicate",
              onClick: () => handlers.onDuplicate?.(row),
            },
            {
              key: "delete",
              label: "Delete",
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
          "Full-featured CMS table built on `@tanstack/react-table`, `SearchForm`, and `RowActionBar`. **Toolbar best practice:** display either `actions` (for operational CRUD views) OR `title` (for read/analytics views) in the left toolbar region instead of crowding both together.",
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

function DefaultMockDemo({
  persistSettings = true,
  delayMs = 240,
}: {
  persistSettings?: boolean;
  delayMs?: number;
}) {
  const datasetRef = React.useRef<ArticleRecord[]>([...MOCK_ARTICLES]);
  const nextIdCounterRef = React.useRef(MOCK_ARTICLES.length + 1);
  const [mutating, setMutating] = React.useState(false);
  const [lastAction, setLastAction] = React.useState<string>("");

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingRow, setEditingRow] = React.useState<ArticleRecord | null>(null);
  const [formState, setFormState] = React.useState<ArticleFormState>(EMPTY_FORM_STATE);

  const tableQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-default", delayMs],
    initialPagination: { page: 1, pageSize: 10 },
    queryFn: (params) => queryMockDataset(datasetRef.current, params, delayMs),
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
        return `Updated ${editingRow.id} via mock API`;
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
        summary: `Created via dialog form (#${nextNum}).`,
      };
      datasetRef.current = [created, ...datasetRef.current];
      return `Created ${created.id} via mock API`;
    });
  };

  const columns = React.useMemo(
    () =>
      createArticleColumns({
        onEdit: openEditDialog,
        onToggleStatus: (row) => {
          void runMutation(() => {
            const nextStatus: ArticleStatus =
              row.status === "published" ? "archived" : "published";
            datasetRef.current = datasetRef.current.map((item) =>
              item.id === row.id ? { ...item, status: nextStatus } : item,
            );
            return `${nextStatus === "published" ? "Published" : "Archived"} ${row.id}`;
          });
        },
        onDuplicate: (row) => {
          void runMutation(() => {
            const nextNum = nextIdCounterRef.current;
            nextIdCounterRef.current += 1;
            const copy: ArticleRecord = {
              ...row,
              id: `ART-${String(1000 + nextNum)}`,
              title: `${row.title} (Copy)`,
              status: "draft",
            };
            datasetRef.current = [copy, ...datasetRef.current];
            return `Duplicated ${row.id} as ${copy.id}`;
          });
        },
        onDelete: (row) => {
          void runMutation(() => {
            datasetRef.current = datasetRef.current.filter((item) => item.id !== row.id);
            return `Deleted ${row.id} via RowActionBar`;
          });
        },
      }),
    [openEditDialog, runMutation],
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
          fields: EXTRA_KEYWORD_FIELD,
          ...tableQuery.search,
        }}
        actions={
          <Button type="button" size="sm" disabled={mutating} onClick={openCreateDialog}>
            <PlusIcon data-icon="inline-start" aria-hidden="true" />
            <span>New Article</span>
          </Button>
        }
        selectionActions={({ selectedRows, clearSelection }) => (
          <>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                setLastAction(`Exported ${selectedRows.length} article(s)`);
              }}
            >
              <DownloadIcon data-icon="inline-start" aria-hidden="true" />
              <span>Export CSV</span>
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
                  return `Deleted ${ids.size} article(s) via mock API`;
                });
              }}
            >
              <Trash2Icon data-icon="inline-start" aria-hidden="true" />
              <span>Delete</span>
            </Button>
          </>
        )}
      />

      {lastAction && (
        <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          Last action: <span className="font-medium text-foreground">{lastAction}</span>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingRow ? `Edit ${editingRow.id}` : "New Article"}</DialogTitle>
            <DialogDescription>
              {editingRow
                ? "Update the article details and submit to persist changes via the mock API."
                : "Create a new CMS article record and refresh the table via the mock API."}
            </DialogDescription>
          </DialogHeader>

          <form id="article-dialog-form" onSubmit={(e) => void handleSaveForm(e)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="article-title-input">Title</Label>
              <Input
                id="article-title-input"
                clearable
                required
                placeholder="Enter article title..."
                value={formState.title}
                onChange={(e) => setFormState((prev) => ({ ...prev, title: e.target.value }))}
                onClear={() => setFormState((prev) => ({ ...prev, title: "" }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label id="article-status-label">Status</Label>
                <Select
                  items={STATUS_ENUM.map((opt) => ({ value: opt.value, label: opt.label }))}
                  value={formState.status}
                  onValueChange={(value) => {
                    if (value) {
                      setFormState((prev) => ({ ...prev, status: value as ArticleStatus }));
                    }
                  }}
                >
                  <SelectTrigger aria-labelledby="article-status-label" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {STATUS_ENUM.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label id="article-category-label">Category</Label>
                <Select
                  items={CATEGORY_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                  value={formState.category}
                  onValueChange={(value) => {
                    if (value) {
                      setFormState((prev) => ({ ...prev, category: value as ArticleCategory }));
                    }
                  }}
                >
                  <SelectTrigger aria-labelledby="article-category-label" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {CATEGORY_OPTIONS.map((opt) => (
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
              <Label htmlFor="article-author-input">Author</Label>
              <Input
                id="article-author-input"
                clearable
                placeholder="Author name"
                value={formState.author}
                onChange={(e) => setFormState((prev) => ({ ...prev, author: e.target.value }))}
                onClear={() => setFormState((prev) => ({ ...prev, author: "" }))}
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">
              <span className="font-medium">Feature on homepage</span>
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
              Cancel
            </Button>
            <Button type="submit" form="article-dialog-form">
              {editingRow ? "Save changes" : "Create article"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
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
  const [simulateError, setSimulateError] = React.useState(false);
  const simulateErrorRef = React.useRef(simulateError);
  simulateErrorRef.current = simulateError;

  const columns = React.useMemo(() => createArticleColumns(), []);

  const tableQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-server", simulateError],
    initialPagination: { page: 1, pageSize: 8 },
    queryFn: (params) => queryMockDataset(MOCK_ARTICLES, params, 300, simulateErrorRef.current),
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
          Powered by <code className="font-mono text-foreground">useProTableQuery</code>{" "}
          (300ms async mock API · toggle error off and click Retry to recover)
        </span>
        <label className="flex cursor-pointer items-center gap-2 font-medium text-foreground">
          <Switch
            checked={simulateError}
            onCheckedChange={(checked) => setSimulateError(checked)}
          />
          <span>Simulate API error</span>
        </label>
      </div>

      <ProTable<ArticleRecord, ArticleSearchParams>
        title="Server-Side Mock Query"
        description="Title-only left toolbar · sorting, pagination, refresh, and SearchForm run against mock API"
        columns={columns}
        getRowId={(row) => row.id}
        enableRowSelection
        {...tableQuery.tableProps}
        search={{
          fields: EXTRA_KEYWORD_FIELD,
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
  const columns = React.useMemo(() => createArticleColumns(), []);

  const tableQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-pinned"],
    initialPagination: { page: 1, pageSize: 15 },
    queryFn: (params) => queryMockDataset(MOCK_ARTICLES, params, 200),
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
        title="Sticky Header, Pinned Columns & Expandable Details"
        description="Scroll horizontally to reveal subtle edge dividers and elevation shadows on pinned ID & Actions"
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
          fields: EXTRA_KEYWORD_FIELD,
          defaultVisible: false,
          ...tableQuery.search,
        }}
        renderSubComponent={({ row }) => (
          <div className="grid gap-3 text-xs sm:grid-cols-3">
            <div className="min-w-0">
              <div className="font-medium text-muted-foreground">Slug</div>
              <div className="mt-0.5 font-mono break-words text-foreground">
                {row.original.slug}
              </div>
            </div>
            <div className="min-w-0">
              <div className="font-medium text-muted-foreground">Author</div>
              <div className="mt-0.5 break-words text-foreground">{row.original.author}</div>
            </div>
            <div className="min-w-0">
              <div className="font-medium text-muted-foreground">Summary</div>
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
    const tableContainer = canvasElement.querySelector<HTMLElement>('[data-slot="table-container"]');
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
  const [forceSkeleton, setForceSkeleton] = React.useState(false);
  const columns = React.useMemo(() => createArticleColumns().slice(0, 5), []);

  const loadingQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-loading-demo"],
    initialPagination: { page: 1, pageSize: 5 },
    queryFn: (params) => queryMockDataset(MOCK_ARTICLES, params, 700),
    resultTransform: (res) => ({
      list: res.items,
      total: res.meta.total,
      page: res.meta.page,
      pageSize: res.meta.pageSize,
    }),
  });

  const emptyQuery = useProTableQuery<ArticleRecord, ArticleSearchParams, MockApiPayload>({
    queryKey: ["cms-articles-empty-reset-demo"],
    initialParams: { keyword: "non-existent-slug" },
    initialPagination: { page: 1, pageSize: 5 },
    queryFn: (params) => queryMockDataset(MOCK_ARTICLES, params, 220),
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
    queryKey: ["cms-articles-error-retry-demo"],
    initialPagination: { page: 1, pageSize: 5 },
    queryFn: (params) => queryMockDataset(MOCK_ARTICLES, params, 240, shouldFailRef.current),
    resultTransform: (res) => ({
      list: res.items,
      total: res.meta.total,
      page: res.meta.page,
      pageSize: res.meta.pageSize,
    }),
  });

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
          <span className="text-muted-foreground">
            Trigger a 700ms request or toggle initial skeleton preview:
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
              <span>Reload (700ms)</span>
            </Button>
            <label className="flex cursor-pointer items-center gap-2 text-foreground">
              <Switch checked={forceSkeleton} onCheckedChange={setForceSkeleton} />
              <span>Preview initial skeleton</span>
            </label>
          </div>
        </div>
        <ProTable<ArticleRecord, ArticleSearchParams>
          title="1. Skeleton & Element Plus Loading Overlay"
          columns={columns}
          getRowId={(row) => row.id}
          {...loadingQuery.tableProps}
          data={forceSkeleton ? [] : loadingQuery.data}
          loading={forceSkeleton || loadingQuery.loading}
          loadingText="Fetching latest articles..."
          search={false}
        />
      </div>

      <ProTable<ArticleRecord, ArticleSearchParams>
        title="2. Empty Filtered → Reset Filters (Real Mock Fetch)"
        description="Starts with an unmatched keyword; clicking Reset filters clears params and loads real mock rows"
        columns={columns}
        getRowId={(row) => row.id}
        {...emptyQuery.tableProps}
        search={{
          fields: EXTRA_KEYWORD_FIELD,
          ...emptyQuery.search,
          onReset: () => {
            emptyQuery.setParams({});
          },
        }}
      />

      <div className="space-y-2">
        <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
          <span className="text-muted-foreground">
            First load fails; click Retry inside the table or re-trigger an API error here:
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
            Trigger Error Again
          </Button>
        </div>
        <ProTable<ArticleRecord, ArticleSearchParams>
          title="3. API Error → Retry Recovery (Real Mock Fetch)"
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
  const alignmentColumns = React.useMemo<ColumnDef<ArticleRecord>[]>(
    () => [
      {
        accessorKey: "id",
        header: "ID",
        meta: { title: "ID", copyable: true },
      },
      {
        accessorKey: "title",
        header: "Title",
        meta: { title: "Title", ellipsis: true },
      },
      {
        accessorKey: "status",
        header: "Status",
        meta: {
          title: "Status",
          valueEnum: STATUS_ENUM,
          renderAsBadge: true,
        },
      },
      {
        accessorKey: "views",
        header: "Views (cell right, header inherited center)",
        cell: ({ row }) => (
          <span className="font-medium tabular-nums">
            {row.original.views.toLocaleString("en-US")}
          </span>
        ),
        meta: {
          title: "Views",
          align: "right",
        },
      },
      {
        accessorKey: "publishedAt",
        header: "Published (both right)",
        cell: ({ row }) => <span className="tabular-nums">{row.original.publishedAt}</span>,
        meta: {
          title: "Published",
          align: "right",
          headerAlign: "right",
        },
      },
    ],
    [],
  );

  return (
    <ProTable<ArticleRecord, ArticleSearchParams>
      title="Table-Level Header Alignment (headerAlign='center')"
      description="Table headerAlign='center' centers all headers unless overridden by column meta.headerAlign, while cell align remains independent"
      columns={alignmentColumns}
      data={MOCK_ARTICLES.slice(0, 6)}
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
    await expect(canvas.getByRole("button", { name: "2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
};
