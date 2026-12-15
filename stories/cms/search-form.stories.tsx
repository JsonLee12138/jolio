import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ColumnDef } from "@tanstack/react-table";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import {
  SearchForm,
  SearchFormActions,
  SearchFormItem,
  type SearchFieldConfig,
  type SearchFieldOption,
} from "@/components/cms/search-form";
import { Badge } from "@/components/ui/badge";
import { DataTable, DataTableColumnHeader } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { dayjs } from "@/lib/date";

type ArticleFilterValues = {
  keyword?: string;
  status?: string;
  tags?: string[];
  createdAt?: [string, string];
  views?: [number | undefined, number | undefined];
  featuredOnly?: boolean;
};

const STATUS_OPTIONS: SearchFieldOption[] = [
  { label: "Draft", value: "draft" },
  { label: "In Review", value: "review" },
  { label: "Published", value: "published" },
  { label: "Archived", value: "archived" },
];

const TAG_OPTIONS: SearchFieldOption[] = [
  { label: "Release Notes", value: "release" },
  { label: "Engineering", value: "engineering" },
  { label: "Design System", value: "design-system" },
  { label: "Announcement", value: "announcement" },
  { label: "Tutorial", value: "tutorial" },
];

const DEFAULT_FIELDS: SearchFieldConfig<ArticleFilterValues>[] = [
  {
    name: "keyword",
    label: "Keyword",
    type: "input",
    placeholder: "Search title or slug...",
    tooltip: "Supports title, slug, or author handle.",
  },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: STATUS_OPTIONS,
    placeholder: "All statuses",
    allLabel: "All statuses",
  },
  {
    name: "tags",
    label: "Tags",
    type: "combobox",
    multiple: true,
    options: TAG_OPTIONS,
    placeholder: "Filter by tags...",
  },
  {
    name: "createdAt",
    label: "Created Date",
    type: "date-range",
    valueFormat: "YYYY-MM-DD",
    shortcuts: [
      {
        text: "Last 7 days",
        value: () => [dayjs().subtract(6, "day"), dayjs()],
      },
      {
        text: "This month",
        value: () => [dayjs().startOf("month"), dayjs().endOf("month")],
      },
    ],
  },
  {
    name: "views",
    label: "Views Range",
    type: "number-range",
    min: 0,
    startPlaceholder: "Min views",
    endPlaceholder: "Max views",
  },
  {
    name: "featuredOnly",
    label: "Featured",
    type: "switch",
    checkedLabel: "Featured only",
    uncheckedLabel: "All articles",
  },
];

const meta = {
  title: "CMS/SearchForm",
  component: SearchForm,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof SearchForm>;

export default meta;
type Story = StoryObj<typeof meta>;

function DefaultSearchDemo() {
  const [submitted, setSubmitted] = React.useState<Partial<ArticleFilterValues>>({});

  return (
    <div className="space-y-4">
      <SearchForm<ArticleFilterValues>
        fields={DEFAULT_FIELDS}
        onSearch={(values) => setSubmitted(values)}
        onReset={(values) => setSubmitted(values)}
      />
      <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs">
        <div className="mb-1 font-medium text-muted-foreground">Submitted Query Params</div>
        <pre className="overflow-x-auto text-foreground">
          {JSON.stringify(submitted, null, 2)}
        </pre>
      </div>
    </div>
  );
}

export const Default: Story = {
  render: () => <DefaultSearchDemo />,
};

export const InlineLabels: Story = {
  render: () => (
    <SearchForm<ArticleFilterValues>
      fields={DEFAULT_FIELDS}
      labelLayout="inline"
      labelWidth={84}
      defaultCollapsed={false}
    />
  ),
};

type AllTypesValues = {
  title?: string;
  priority?: number;
  scoreRange?: [number | undefined, number | undefined];
  category?: string;
  reviewer?: string;
  labels?: string[];
  publishDate?: string;
  publishWindow?: [string, string];
  scheduledAt?: string;
  maintenanceWindow?: [string, string];
  urgentOnly?: boolean;
  customToken?: string;
};

const ALL_TYPES_FIELDS: SearchFieldConfig<AllTypesValues>[] = [
  {
    name: "title",
    label: "Title",
    type: "input",
    order: 1,
    tooltip: "Highest priority via order=1",
  },
  {
    name: "category",
    label: "Category (Async)",
    type: "select",
    order: 2,
    fieldNames: { label: "name", value: "slug" },
    options: () =>
      Promise.resolve([
        { label: "", value: "", name: "Product News", slug: "news" },
        { label: "", value: "", name: "Engineering Blog", slug: "eng" },
        { label: "", value: "", name: "Changelog", slug: "changelog" },
      ]),
  },
  {
    name: "reviewer",
    label: "Reviewer",
    type: "combobox",
    order: 3,
    options: [
      { label: "Ada Lovelace", value: "ada" },
      { label: "Grace Hopper", value: "grace" },
      { label: "Alan Turing", value: "alan" },
    ],
  },
  {
    name: "labels",
    label: "Labels",
    type: "combobox",
    multiple: true,
    order: 4,
    options: TAG_OPTIONS,
  },
  {
    name: "priority",
    label: "Priority",
    type: "number",
    min: 1,
    max: 10,
    order: 5,
  },
  {
    name: "scoreRange",
    label: "Score Range",
    type: "number-range",
    min: 0,
    max: 100,
    order: 6,
  },
  {
    name: "publishDate",
    label: "Publish Date",
    type: "date",
    valueFormat: "YYYY-MM-DD",
    order: 7,
  },
  {
    name: "publishWindow",
    label: "Publish Window",
    type: "date-range",
    valueFormat: "YYYY-MM-DD",
    span: 2,
    order: 8,
  },
  {
    name: "scheduledAt",
    label: "Scheduled Time",
    type: "datetime",
    valueFormat: "YYYY-MM-DD HH:mm:ss",
    order: 9,
  },
  {
    name: "maintenanceWindow",
    label: "Maintenance",
    type: "datetime-range",
    valueFormat: "YYYY-MM-DD HH:mm:ss",
    span: 2,
    order: 10,
  },
  {
    name: "urgentOnly",
    label: "Urgent",
    type: "switch",
    checkedLabel: "Urgent only",
    uncheckedLabel: "All",
    order: 11,
  },
  {
    name: "customToken",
    label: "Custom Slug",
    type: "custom",
    order: 12,
    render: ({ id, value, onChange, placeholder, disabled }) => (
      <Input
        id={id}
        value={typeof value === "string" ? value : ""}
        placeholder={placeholder || "prefix/custom-slug"}
        disabled={disabled}
        clearable
        onChange={(e) => onChange(e.target.value)}
        onClear={() => onChange("")}
      />
    ),
  },
];

export const AllFieldTypes: Story = {
  render: () => <SearchForm<AllTypesValues> fields={ALL_TYPES_FIELDS} defaultCollapsed={false} />,
};

function ComposableDemo() {
  const [values, setValues] = React.useState<{ query: string; owner: string; region: string }>({
    query: "",
    owner: "",
    region: "",
  });

  return (
    <SearchForm
      values={values}
      onValuesChange={(next) => setValues(next as typeof values)}
      onSearch={() => undefined}
      onReset={() => setValues({ query: "", owner: "", region: "" })}
    >
      <SearchFormItem
        label="Search Query"
        htmlFor="composable-query"
        tooltip="Composed directly via JSX children"
        active={values.query.trim().length > 0}
      >
        <Input
          id="composable-query"
          clearable
          placeholder="Search records..."
          value={values.query}
          onChange={(e) => setValues((prev) => ({ ...prev, query: e.target.value }))}
          onClear={() => setValues((prev) => ({ ...prev, query: "" }))}
        />
      </SearchFormItem>
      <SearchFormItem
        label="Owner"
        htmlFor="composable-owner"
        active={values.owner.trim().length > 0}
      >
        <Input
          id="composable-owner"
          clearable
          placeholder="Owner name"
          value={values.owner}
          onChange={(e) => setValues((prev) => ({ ...prev, owner: e.target.value }))}
          onClear={() => setValues((prev) => ({ ...prev, owner: "" }))}
        />
      </SearchFormItem>
      <SearchFormItem
        label="Region"
        htmlFor="composable-region"
        active={values.region.trim().length > 0}
      >
        <Input
          id="composable-region"
          clearable
          placeholder="us-east / ap-sg"
          value={values.region}
          onChange={(e) => setValues((prev) => ({ ...prev, region: e.target.value }))}
          onClear={() => setValues((prev) => ({ ...prev, region: "" }))}
        />
      </SearchFormItem>
      <SearchFormActions />
    </SearchForm>
  );
}

export const Composable: Story = {
  render: () => <ComposableDemo />,
};

type CmsArticleRow = {
  id: string;
  title: string;
  status: "draft" | "published" | "archived";
  author: string;
  views: number;
};

const SAMPLE_ARTICLES: CmsArticleRow[] = [
  {
    id: "art-1",
    title: "Designing Accessible Form Controls",
    status: "published",
    author: "Alice Chen",
    views: 1840,
  },
  {
    id: "art-2",
    title: "Migrating to Tailwind CSS v4 Tokens",
    status: "published",
    author: "Bob Miller",
    views: 920,
  },
  {
    id: "art-3",
    title: "Q4 Registry Distribution Roadmap",
    status: "draft",
    author: "Alice Chen",
    views: 110,
  },
  {
    id: "art-4",
    title: "Legacy Grid Layout Deprecation Guide",
    status: "archived",
    author: "Clara Lin",
    views: 430,
  },
];

const ARTICLE_COLUMNS: ColumnDef<CmsArticleRow>[] = [
  {
    accessorKey: "title",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Title" />,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue<CmsArticleRow["status"]>("status");
      const variant =
        status === "published" ? "default" : status === "draft" ? "secondary" : "outline";
      return (
        <Badge variant={variant} className="capitalize">
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "author",
    header: "Author",
  },
  {
    accessorKey: "views",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Views" className="justify-end" />
    ),
    cell: ({ row }) => (
      <div className="text-right font-medium">{row.getValue<number>("views")}</div>
    ),
  },
];

function WithDataTableDemo() {
  const [filters, setFilters] = React.useState<{
    keyword?: string;
    status?: string;
    author?: string;
  }>({});

  const filteredData = React.useMemo(() => {
    return SAMPLE_ARTICLES.filter((row) => {
      if (
        filters.keyword &&
        !row.title.toLowerCase().includes(filters.keyword.toLowerCase()) &&
        !row.author.toLowerCase().includes(filters.keyword.toLowerCase())
      ) {
        return false;
      }
      if (filters.status && row.status !== filters.status) {
        return false;
      }
      if (filters.author && !row.author.toLowerCase().includes(filters.author.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [filters]);

  return (
    <div className="space-y-4">
      <SearchForm
        fields={[
          { name: "keyword", label: "Keyword", type: "input", placeholder: "Title or author..." },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: [
              { label: "Published", value: "published" },
              { label: "Draft", value: "draft" },
              { label: "Archived", value: "archived" },
            ],
          },
          { name: "author", label: "Author", type: "input" },
        ]}
        onSearch={(next) => setFilters(next)}
        onReset={(next) => setFilters(next)}
      />
      <DataTable columns={ARTICLE_COLUMNS} data={filteredData} initialPageSize={5} />
    </div>
  );
}

export const WithDataTable: Story = {
  render: () => <WithDataTableDemo />,
};

type InteractiveValues = {
  keyword?: string;
  status?: string;
  category?: string;
  author?: string;
  minViews?: number;
};

const INTERACTIVE_FIELDS: SearchFieldConfig<InteractiveValues>[] = [
  { name: "keyword", label: "Keyword", type: "input", placeholder: "Search keyword" },
  {
    name: "status",
    label: "Status",
    type: "select",
    defaultValue: "published",
    options: STATUS_OPTIONS,
  },
  {
    name: "category",
    label: "Category",
    type: "select",
    options: [
      { label: "News", value: "news" },
      { label: "Guides", value: "guides" },
    ],
  },
  { name: "author", label: "Author", type: "input", placeholder: "Author name" },
  { name: "minViews", label: "Min Views", type: "number", placeholder: "0" },
];

const interactiveSearchSpy = fn();
const interactiveResetSpy = fn();

export const Interactive: Story = {
  render: () => (
    <SearchForm<InteractiveValues>
      fields={INTERACTIVE_FIELDS}
      onSearch={interactiveSearchSpy}
      onReset={interactiveResetSpy}
    />
  ),
  play: async ({ canvasElement }) => {
    interactiveSearchSpy.mockClear();
    interactiveResetSpy.mockClear();

    const canvas = within(canvasElement);

    // 1. Collapsed by default when fields exceed 1 row; action buttons remain on a single horizontal line
    const searchButton = canvas.getByRole("button", { name: /^Search$/i });
    const resetButton = canvas.getByRole("button", { name: /^Reset$/i });
    const expandButton = canvas.getByRole("button", { name: /Expand/i });
    await expect(expandButton).toHaveAttribute("aria-expanded", "false");

    const searchRect = searchButton.getBoundingClientRect();
    const resetRect = resetButton.getBoundingClientRect();
    const expandRect = expandButton.getBoundingClientRect();
    await expect(Math.abs(searchRect.top - resetRect.top)).toBeLessThanOrEqual(2);
    await expect(Math.abs(searchRect.top - expandRect.top)).toBeLessThanOrEqual(2);

    const minViewsHidden = canvas.queryByLabelText("Min Views");
    if (minViewsHidden) {
      await expect(minViewsHidden).not.toBeVisible();
    }

    // 2. Typing whitespace-padded text & pressing Enter triggers trimmed, omitEmpty search
    const keywordInput = canvas.getByLabelText("Keyword");
    await userEvent.type(keywordInput, "  alice  {Enter}");
    await waitFor(async () => {
      await expect(interactiveSearchSpy).toHaveBeenCalledWith({
        keyword: "alice",
        status: "published",
      });
    });

    // 3. Expand, edit the collapsed-row field ("Min Views"), then collapse -> shows +1 active badge
    await userEvent.click(expandButton);
    const collapseButton = canvas.getByRole("button", { name: /Collapse/i });
    await expect(collapseButton).toHaveAttribute("aria-expanded", "true");

    const minViewsInput = canvas.getByLabelText("Min Views");
    await expect(minViewsInput).toBeVisible();
    await userEvent.type(minViewsInput, "100");

    await userEvent.click(collapseButton);
    const expandWithBadge = canvas.getByRole("button", { name: /Expand/i });
    await expect(expandWithBadge).toHaveTextContent("+1");

    // 4. Reset restores defaultValues (status: "published") and clears user-entered fields
    await userEvent.click(resetButton);
    await waitFor(async () => {
      await expect(interactiveResetSpy).toHaveBeenCalledWith({
        status: "published",
      });
    });
    await expect(keywordInput).toHaveValue("");
    await expect(expandWithBadge).not.toHaveTextContent("+1");
  },
};
