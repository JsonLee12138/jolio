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
import { isString } from "@/lib/utils";
import { StoryText, useStoryLocale } from "../story-i18n";

type ArticleFilterValues = {
  keyword?: string;
  status?: string;
  tags?: string[];
  createdAt?: [string, string];
  views?: [number | undefined, number | undefined];
  featuredOnly?: boolean;
};

function getStatusOptions(isZh: boolean): SearchFieldOption[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    { label: t("Draft", "草稿"), value: "draft" },
    { label: t("In Review", "审核中"), value: "review" },
    { label: t("Published", "已发布"), value: "published" },
    { label: t("Archived", "已归档"), value: "archived" },
  ];
}

function getTagOptions(isZh: boolean): SearchFieldOption[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    { label: t("Release Notes", "发布说明"), value: "release" },
    { label: t("Engineering", "工程技术"), value: "engineering" },
    { label: t("Design System", "设计系统"), value: "design-system" },
    { label: t("Announcement", "公告"), value: "announcement" },
    { label: t("Tutorial", "教程"), value: "tutorial" },
  ];
}

function getDefaultFields(isZh: boolean): SearchFieldConfig<ArticleFilterValues>[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    {
      name: "keyword",
      label: t("Keyword", "关键词"),
      type: "input",
      placeholder: t("Search title or slug...", "搜索标题或标识..."),
      tooltip: t("Supports title, slug, or author handle.", "支持标题、标识或作者用户名。"),
    },
    {
      name: "status",
      label: t("Status", "状态"),
      type: "select",
      options: getStatusOptions(isZh),
      placeholder: t("All statuses", "全部状态"),
      allLabel: t("All statuses", "全部状态"),
    },
    {
      name: "tags",
      label: t("Tags", "标签"),
      type: "combobox",
      multiple: true,
      options: getTagOptions(isZh),
      placeholder: t("Filter by tags...", "按标签筛选..."),
    },
    {
      name: "createdAt",
      label: t("Created Date", "创建日期"),
      type: "date-range",
      valueFormat: "YYYY-MM-DD",
      shortcuts: [
        {
          text: t("Last 7 days", "最近 7 天"),
          value: () => [dayjs().subtract(6, "day"), dayjs()],
        },
        {
          text: t("This month", "本月"),
          value: () => [dayjs().startOf("month"), dayjs().endOf("month")],
        },
      ],
    },
    {
      name: "views",
      label: t("Views Range", "浏览量范围"),
      type: "number-range",
      min: 0,
      startPlaceholder: t("Min views", "最小浏览量"),
      endPlaceholder: t("Max views", "最大浏览量"),
    },
    {
      name: "featuredOnly",
      label: t("Featured", "精选"),
      type: "switch",
      checkedLabel: t("Featured only", "仅看精选"),
      uncheckedLabel: t("All articles", "全部文章"),
    },
  ];
}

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
  const { locale, isZh } = useStoryLocale();
  const [submitted, setSubmitted] = React.useState<Partial<ArticleFilterValues>>({});
  const fields = React.useMemo(() => getDefaultFields(isZh), [isZh]);

  return (
    <div className="space-y-4">
      <SearchForm<ArticleFilterValues>
        key={locale}
        fields={fields}
        onSearch={(values) => setSubmitted(values)}
        onReset={(values) => setSubmitted(values)}
      />
      <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs">
        <div className="mb-1 font-medium text-muted-foreground">
          <StoryText en="Submitted Query Params" zh="已提交的查询参数" />
        </div>
        <pre className="overflow-x-auto text-foreground">{JSON.stringify(submitted, null, 2)}</pre>
      </div>
    </div>
  );
}

export const Default: Story = {
  render: () => <DefaultSearchDemo />,
};

export const InlineLabels: Story = {
  render: function InlineLabelsStory() {
    const { locale, isZh } = useStoryLocale();

    return (
      <SearchForm<ArticleFilterValues>
        key={locale}
        fields={getDefaultFields(isZh)}
        labelLayout="inline"
        labelWidth={84}
        defaultCollapsed={false}
      />
    );
  },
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

function getAllTypesFields(isZh: boolean): SearchFieldConfig<AllTypesValues>[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    {
      name: "title",
      label: t("Title", "标题"),
      type: "input",
      order: 1,
      tooltip: t("Highest priority via order=1", "通过 order=1 设置最高优先级"),
    },
    {
      name: "category",
      label: t("Category (Async)", "分类（异步）"),
      type: "select",
      order: 2,
      fieldNames: { label: "name", value: "slug" },
      options: () =>
        Promise.resolve([
          { label: "", value: "", name: t("Product News", "产品动态"), slug: "news" },
          { label: "", value: "", name: t("Engineering Blog", "工程博客"), slug: "eng" },
          { label: "", value: "", name: t("Changelog", "更新日志"), slug: "changelog" },
        ]),
    },
    {
      name: "reviewer",
      label: t("Reviewer", "审核人"),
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
      label: t("Labels", "标签"),
      type: "combobox",
      multiple: true,
      order: 4,
      options: getTagOptions(isZh),
    },
    {
      name: "priority",
      label: t("Priority", "优先级"),
      type: "number",
      min: 1,
      max: 10,
      order: 5,
    },
    {
      name: "scoreRange",
      label: t("Score Range", "评分范围"),
      type: "number-range",
      min: 0,
      max: 100,
      order: 6,
    },
    {
      name: "publishDate",
      label: t("Publish Date", "发布日期"),
      type: "date",
      valueFormat: "YYYY-MM-DD",
      order: 7,
    },
    {
      name: "publishWindow",
      label: t("Publish Window", "发布窗口期"),
      type: "date-range",
      valueFormat: "YYYY-MM-DD",
      span: 2,
      order: 8,
    },
    {
      name: "scheduledAt",
      label: t("Scheduled Time", "定时发布时间"),
      type: "datetime",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      order: 9,
    },
    {
      name: "maintenanceWindow",
      label: t("Maintenance", "维护窗口"),
      type: "datetime-range",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      span: 2,
      order: 10,
    },
    {
      name: "urgentOnly",
      label: t("Urgent", "紧急"),
      type: "switch",
      checkedLabel: t("Urgent only", "仅看紧急"),
      uncheckedLabel: t("All", "全部"),
      order: 11,
    },
    {
      name: "customToken",
      label: t("Custom Slug", "自定义标识"),
      type: "custom",
      order: 12,
      render: ({ id, value, onChange, placeholder, disabled }) => (
        <Input
          id={id}
          value={isString(value) ? value : ""}
          placeholder={placeholder || t("prefix/custom-slug", "前缀/自定义标识")}
          disabled={disabled}
          clearable
          onChange={(e) => onChange(e.target.value)}
          onClear={() => onChange("")}
        />
      ),
    },
  ];
}

export const AllFieldTypes: Story = {
  render: function AllFieldTypesStory() {
    const { locale, isZh } = useStoryLocale();

    return (
      <SearchForm<AllTypesValues>
        key={locale}
        fields={getAllTypesFields(isZh)}
        defaultCollapsed={false}
      />
    );
  },
};

function ComposableDemo() {
  const { text } = useStoryLocale();

  const [values, setValues] = React.useState<{ query: string; owner: string; region: string }>({
    query: "",
    owner: "",
    region: "",
  });

  return (
    <SearchForm
      values={values}
      // SAFETY: `ComposableDemo` binds all field values matching its controlled `{ query, owner, region }` shape.
      onValuesChange={(next) => setValues(next as typeof values)}
      onSearch={() => undefined}
      onReset={() => setValues({ query: "", owner: "", region: "" })}
    >
      <SearchFormItem
        label={text("Search Query", "搜索查询")}
        htmlFor="composable-query"
        tooltip={text("Composed directly via JSX children", "直接通过 JSX 子元素组合")}
        active={values.query.trim().length > 0}
      >
        <Input
          id="composable-query"
          clearable
          placeholder={text("Search records...", "搜索记录...")}
          value={values.query}
          onChange={(e) => setValues((prev) => ({ ...prev, query: e.target.value }))}
          onClear={() => setValues((prev) => ({ ...prev, query: "" }))}
        />
      </SearchFormItem>
      <SearchFormItem
        label={text("Owner", "负责人")}
        htmlFor="composable-owner"
        active={values.owner.trim().length > 0}
      >
        <Input
          id="composable-owner"
          clearable
          placeholder={text("Owner name", "负责人姓名")}
          value={values.owner}
          onChange={(e) => setValues((prev) => ({ ...prev, owner: e.target.value }))}
          onClear={() => setValues((prev) => ({ ...prev, owner: "" }))}
        />
      </SearchFormItem>
      <SearchFormItem
        label={text("Region", "区域")}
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

function getSampleArticles(isZh: boolean): CmsArticleRow[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    {
      id: "art-1",
      title: t("Designing Accessible Form Controls", "设计无障碍表单控件"),
      status: "published",
      author: "Alice Chen",
      views: 1840,
    },
    {
      id: "art-2",
      title: t("Migrating to Tailwind CSS v4 Tokens", "迁移到 Tailwind CSS v4 Token"),
      status: "published",
      author: "Bob Miller",
      views: 920,
    },
    {
      id: "art-3",
      title: t("Q4 Registry Distribution Roadmap", "第四季度注册表分发路线图"),
      status: "draft",
      author: "Alice Chen",
      views: 110,
    },
    {
      id: "art-4",
      title: t("Legacy Grid Layout Deprecation Guide", "旧版网格布局弃用指南"),
      status: "archived",
      author: "Clara Lin",
      views: 430,
    },
  ];
}

function getArticleColumns(isZh: boolean): ColumnDef<CmsArticleRow>[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  const statusLabels: Record<CmsArticleRow["status"], string> = {
    published: t("published", "已发布"),
    draft: t("draft", "草稿"),
    archived: t("archived", "已归档"),
  };

  return [
    {
      accessorKey: "title",
      header: ({ column }) => <DataTableColumnHeader column={column} title={t("Title", "标题")} />,
    },
    {
      accessorKey: "status",
      header: t("Status", "状态"),
      cell: ({ row }) => {
        const status = row.getValue<CmsArticleRow["status"]>("status");

        const variant =
          status === "published" ? "default" : status === "draft" ? "secondary" : "outline";

        return (
          <Badge variant={variant} className="capitalize">
            {statusLabels[status]}
          </Badge>
        );
      },
    },
    {
      accessorKey: "author",
      header: t("Author", "作者"),
    },
    {
      accessorKey: "views",
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={t("Views", "浏览量")}
          className="justify-end"
        />
      ),
      cell: ({ row }) => (
        <div className="text-right font-medium">{row.getValue<number>("views")}</div>
      ),
    },
  ];
}

function WithDataTableDemo() {
  const { locale, isZh, text } = useStoryLocale();

  const [filters, setFilters] = React.useState<{
    keyword?: string;
    status?: string;
    author?: string;
  }>({});

  const articles = React.useMemo(() => getSampleArticles(isZh), [isZh]);
  const columns = React.useMemo(() => getArticleColumns(isZh), [isZh]);

  const filteredData = React.useMemo(() => {
    return articles.filter((row) => {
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
  }, [articles, filters]);

  return (
    <div className="space-y-4">
      <SearchForm
        key={locale}
        fields={[
          {
            name: "keyword",
            label: text("Keyword", "关键词"),
            type: "input",
            placeholder: text("Title or author...", "标题或作者..."),
          },
          {
            name: "status",
            label: text("Status", "状态"),
            type: "select",
            options: [
              { label: text("Published", "已发布"), value: "published" },
              { label: text("Draft", "草稿"), value: "draft" },
              { label: text("Archived", "已归档"), value: "archived" },
            ],
          },
          { name: "author", label: text("Author", "作者"), type: "input" },
        ]}
        onSearch={(next) => setFilters(next)}
        onReset={(next) => setFilters(next)}
      />
      <DataTable columns={columns} data={filteredData} initialPageSize={5} />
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

function getInteractiveFields(isZh: boolean): SearchFieldConfig<InteractiveValues>[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    {
      name: "keyword",
      label: t("Keyword", "关键词"),
      type: "input",
      placeholder: t("Search keyword", "输入关键词搜索"),
    },
    {
      name: "status",
      label: t("Status", "状态"),
      type: "select",
      defaultValue: "published",
      options: getStatusOptions(isZh),
    },
    {
      name: "category",
      label: t("Category", "分类"),
      type: "select",
      options: [
        { label: t("News", "新闻"), value: "news" },
        { label: t("Guides", "指南"), value: "guides" },
      ],
    },
    {
      name: "author",
      label: t("Author", "作者"),
      type: "input",
      placeholder: t("Author name", "作者姓名"),
    },
    { name: "minViews", label: t("Min Views", "最小浏览量"), type: "number", placeholder: "0" },
  ];
}

const interactiveSearchSpy = fn();
const interactiveResetSpy = fn();

export const Interactive: Story = {
  render: function InteractiveStory() {
    const { locale, isZh } = useStoryLocale();

    return (
      <SearchForm<InteractiveValues>
        key={locale}
        fields={getInteractiveFields(isZh)}
        onSearch={interactiveSearchSpy}
        onReset={interactiveResetSpy}
      />
    );
  },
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
