import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { z } from "zod";
import type { UploadFileItem } from "@/components/cms/file-upload";
import { ProModal, useModal } from "@/components/cms/pro-modal";
import {
  defineWidget,
  fieldMeta,
  type FieldsUI,
  SchemaForm,
  SchemaFormProvider,
  SchemaFormRenderer,
  type SchemaFormSection,
  useSchemaForm,
} from "@/components/cms/schema-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TreeNodeData } from "@/components/ui/tree";
import { isString } from "@/lib/utils";
import { StoryText, useStoryLocale } from "../story-i18n";

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getArticleSections(isZh: boolean): SchemaFormSection[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    {
      key: "core",
      title: t("Article Details", "文章详情"),
      description: t(
        "Required metadata and defaults inferred directly from Zod v4 .meta().",
        "直接从 Zod v4 .meta() 推导的必填元数据与默认值。",
      ),
    },
    {
      key: "advanced",
      title: t("Advanced Settings", "高级设置"),
      description: t(
        "SEO overrides and CDN caching controls (auto-opens on error).",
        "SEO 覆盖与 CDN 缓存控制（校验出错时自动展开）。",
      ),
      collapsible: true,
      defaultOpen: false,
    },
  ];
}

// 1. Zod-meta-first schema: demonstrates wrapper chain (.meta().optional()),
//    .default(), z.enum(), derive/normalize, and collapsible section errors
//    WITHOUT needing a separate fieldsUI prop.
function createZodMetaArticleSchema(isZh: boolean) {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return z.object({
    title: z
      .string()
      .min(3, t("Title must be at least 3 characters", "标题至少需要 3 个字符"))
      .default("")
      .meta(
        fieldMeta({
          label: t("Title", "标题"),
          widget: "input",
          section: "core",
          placeholder: t("e.g. Zero-Bundle Registry Architecture", "例如：零打包注册表架构"),
          clearable: true,
          normalize: (val) => (isString(val) ? val.trim() : ""),
        }),
      ),
    slug: z
      .string()
      .min(2, t("Slug is required", "URL 标识为必填项"))
      .default("")
      .meta(
        fieldMeta<{ title?: string; slug?: string }, string>({
          label: t("URL Slug", "URL 标识"),
          widget: "input",
          section: "core",
          placeholder: t("auto-generated-from-title", "根据标题自动生成"),
          tooltip: t(
            "Automatically derived from title until edited manually.",
            "手动编辑前会根据标题自动派生。",
          ),
          derive: (values) => slugify(values.title ?? ""),
          normalize: (val) => (isString(val) ? slugify(val) : ""),
        }),
      ),
    category: z
      .enum(["engineering", "design", "release"])
      .default("engineering")
      .meta(
        fieldMeta({
          label: t("Category", "分类"),
          section: "core",
          clearable: true,
          options: [
            { label: t("Engineering", "工程技术"), value: "engineering" },
            { label: t("Design System", "设计系统"), value: "design" },
            { label: t("Release Notes", "发布说明"), value: "release" },
          ],
        }),
      ),
    publishType: z
      .enum(["internal", "external"])
      .default("internal")
      .meta(
        fieldMeta({
          label: t("Publish Mode", "发布模式"),
          widget: "radio",
          section: "core",
          options: [
            { label: t("Internal Post", "站内文章"), value: "internal" },
            { label: t("External Canonical", "外部规范链接"), value: "external" },
          ],
        }),
      ),
    externalUrl: z
      .string()
      .min(1, t("Canonical URL is required when external", "外部发布时必须填写规范 URL"))
      .meta(
        fieldMeta<{ publishType?: string }, string>({
          label: t("Canonical URL", "规范 URL"),
          widget: "input",
          section: "core",
          span: 2,
          placeholder: "https://example.com/canonical-article",
          hidden: (vals) => vals.publishType !== "external",
        }),
      )
      .optional(),
    summary: z
      .string()
      .meta(
        fieldMeta({
          label: t("Excerpt", "摘要"),
          widget: "textarea",
          section: "core",
          span: 2,
          rows: 2,
          placeholder: t("Short summary shown in search cards...", "展示在搜索卡片中的简短摘要..."),
        }),
      )
      .optional(),
    featured: z
      .boolean()
      .default(false)
      .meta(
        fieldMeta({
          label: t("Featured on Homepage", "首页精选"),
          section: "advanced",
          placeholder: t("Pin article to hero shelf", "将文章固定到首屏推荐位"),
        }),
      ),
    seoKeywords: z
      .string()
      .min(2, t("SEO keywords must be at least 2 characters", "SEO 关键词至少需要 2 个字符"))
      .default("")
      .meta(
        fieldMeta({
          label: t("SEO Keywords", "SEO 关键词"),
          widget: "input",
          section: "advanced",
          placeholder: "react, base-ui, design-system",
        }),
      ),
    cacheTtl: z
      .number()
      .min(0)
      .max(3600)
      .default(300)
      .meta(
        fieldMeta({
          label: t("Edge Cache TTL (s)", "边缘缓存 TTL（秒）"),
          widget: "slider",
          section: "advanced",
          span: 2,
          step: 60,
        }),
      )
      .optional(),
  });
}

const zodMetaArticleSchema = createZodMetaArticleSchema(false);

type ZodMetaArticleValues = z.infer<typeof zodMetaArticleSchema>;

const meta = {
  title: "CMS/SchemaForm",
  component: SchemaForm,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
    docs: {
      description: {
        component:
          "Single-mode Zod v4 form builder resolving fields via 3-layer merge priority: **Zod introspection** (`enum`, `number min/max`, `.default()`, recursive `z.array(z.object(...))` `itemFields`) < **`.meta(fieldMeta({ ... }))`** (preserved across `.optional()`/`.default()` wrapper chains) < **sparse `fieldsUI`**.\n\nSupports form-level and per-field `validatorTrigger` (single event or array), `reValidateTrigger`, and `validateDebounce`. For modal/external composition, pair [useSchemaForm](?path=/docs/hooks-useschemaform--docs) + `<SchemaFormRenderer />` inside [CMS/ProModal](?path=/docs/cms-promodal--docs).",
      },
    },
  },
} satisfies Meta<typeof SchemaForm>;

export default meta;

type Story = StoryObj<typeof meta>;

function ZodMetaFirstDemo() {
  const { locale, isZh, text } = useStoryLocale();
  const [submitted, setSubmitted] = React.useState<ZodMetaArticleValues | null>(null);
  const schema = React.useMemo(() => createZodMetaArticleSchema(isZh), [isZh]);
  const sections = React.useMemo(() => getArticleSections(isZh), [isZh]);

  return (
    <div className="max-w-2xl space-y-4">
      <SchemaForm
        key={locale}
        schema={schema}
        sections={sections}
        columns={2}
        card
        cardTitle={text("Publish Article (Pure Zod .meta())", "发布文章（纯 Zod .meta()）")}
        cardDescription={text(
          "All widgets, labels, wrapper-chain .meta().optional(), defaults, derive logic, and min/max bounds come from Zod v4.",
          "所有控件、标签、包装链 .meta().optional()、默认值、派生逻辑和 min/max 边界均来自 Zod v4。",
        )}
        submitText={text("Publish", "发布")}
        onSubmit={async (values) => {
          await new Promise((resolve) => setTimeout(resolve, 60));
          setSubmitted(values);
        }}
      />
      {submitted && (
        <pre
          data-testid="submitted-json"
          className="overflow-x-auto rounded-lg border border-border bg-muted/40 p-3 text-xs text-foreground"
        >
          {JSON.stringify(submitted, null, 2)}
        </pre>
      )}
    </div>
  );
}

export const ZodMetaFirst: Story = {
  args: {
    schema: zodMetaArticleSchema,
    onSubmit: () => undefined,
  },
  render: () => <ZodMetaFirstDemo />,
};

// 2. Clean API DTO Zod schema + sparse fieldsUI overrides (recursive array
//    introspection, cascading loadOptions, and cross-field .refine() formError).
function getZoneMap(isZh: boolean) {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return {
    us: [
      { label: t("US East (Virginia)", "美国东部（弗吉尼亚）"), value: "us-east-1" },
      { label: t("US West (Oregon)", "美国西部（俄勒冈）"), value: "us-west-2" },
    ],
    eu: [
      { label: t("EU Central (Frankfurt)", "欧洲中部（法兰克福）"), value: "eu-central-1" },
      { label: t("EU West (Dublin)", "欧洲西部（都柏林）"), value: "eu-west-1" },
    ],
  } as const;
}

function createWebhookDtoSchema(isZh: boolean) {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return z
    .object({
      region: z.enum(["us", "eu"]).default("us"),
      zone: z
        .string()
        .min(1, t("Availability zone is required", "可用区为必填项"))
        .default("us-east-1"),
      endpoint: z
        .string()
        .url(t("Must be a valid HTTPS/HTTP URL", "必须是有效的 HTTPS/HTTP URL"))
        .default("https://hooks.example.com/events"),
      secret: z
        .string()
        .min(6, t("Secret must be at least 6 characters", "密钥至少需要 6 个字符"))
        .default("super-secret-1"),
      confirmSecret: z
        .string()
        .min(6, t("Please confirm secret", "请确认密钥"))
        .default("super-secret-1"),
      headers: z
        .array(
          z.object({
            key: z
              .string()
              .min(1, t("Header key is required", "请求头名称为必填项"))
              .meta(
                fieldMeta({ label: t("Header Name", "请求头名称"), placeholder: "X-Signature" }),
              ),
            value: z
              .string()
              .min(1, t("Header value is required", "请求头值为必填项"))
              .meta(fieldMeta({ label: t("Header Value", "请求头值"), placeholder: "v1" })),
          }),
        )
        .min(0)
        .max(4)
        .default([{ key: "X-Event-Source", value: "jolio-cms" }]),
    })
    .refine((data) => data.secret === data.confirmSecret, {
      message: t("Signing secret and confirmation secret do not match", "签名密钥与确认密钥不一致"),
    });
}

const webhookDtoSchema = createWebhookDtoSchema(false);

type WebhookDtoValues = z.infer<typeof webhookDtoSchema>;

function getWebhookFieldsUI(isZh: boolean): FieldsUI<WebhookDtoValues> {
  const t = (en: string, zh: string) => (isZh ? zh : en);
  const zoneMap = getZoneMap(isZh);

  return {
    region: {
      label: t("Cloud Region", "云区域"),
      clearable: true,
      options: [
        { label: t("North America (US)", "北美（US）"), value: "us" },
        { label: t("Europe (EU)", "欧洲（EU）"), value: "eu" },
      ],
    },
    zone: {
      label: t("Availability Zone", "可用区"),
      widget: "select",
      clearable: true,
      dependencies: ["region"],
      resetOnDependencyChange: true,
      loadOptions: async (values) => {
        await new Promise((resolve) => setTimeout(resolve, 40));

        switch (values.region) {
          case "us":
            return [...zoneMap.us];
          case "eu":
            return [...zoneMap.eu];
          default:
            return [];
        }
      },
    },
    endpoint: {
      label: t("Webhook Endpoint", "Webhook 端点"),
      span: 2,
      placeholder: "https://hooks.example.com/events",
      validator: async (val) => {
        if (isString(val) && val.includes("taken.example.com")) {
          return t("This endpoint domain is already registered", "该端点域名已被注册");
        }

        return undefined;
      },
    },
    secret: {
      label: t("Signing Secret", "签名密钥"),
      widget: "password",
    },
    confirmSecret: {
      label: t("Confirm Secret", "确认密钥"),
      widget: "password",
    },
    headers: {
      label: t("Custom HTTP Headers", "自定义 HTTP 请求头"),
      span: 2,
      addText: t("Add Header", "添加请求头"),
    },
  };
}

function SparseFieldsUIOverrideDemoInner({ isZh }: { isZh: boolean }) {
  const text = (en: string, zh: string) => (isZh ? zh : en);
  const [savedPayload, setSavedPayload] = React.useState<WebhookDtoValues | null>(null);
  const schema = React.useMemo(() => createWebhookDtoSchema(isZh), [isZh]);
  const fieldsUI = React.useMemo(() => getWebhookFieldsUI(isZh), [isZh]);

  const form = useSchemaForm({
    schema,
    fieldsUI,
    onSubmit: async (values) => {
      setSavedPayload(values);
    },
  });

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="xs"
          variant="outline"
          onClick={() =>
            form.setFieldError(
              "endpoint",
              text("Server rejected duplicate endpoint", "服务端拒绝了重复的端点"),
            )
          }
        >
          <StoryText en="Simulate Server Error" zh="模拟服务端错误" />
        </Button>
        <Button type="button" size="xs" variant="ghost" onClick={() => form.reset()}>
          <StoryText en="Reset Defaults" zh="重置默认值" />
        </Button>
      </div>

      <SchemaFormRenderer
        form={form}
        columns={2}
        card
        cardTitle={text(
          "Webhook Config (Clean DTO + Sparse fieldsUI)",
          "Webhook 配置（纯净 DTO + 稀疏 fieldsUI）",
        )}
        cardDescription={text(
          "Recursive z.array(z.object(...)) itemFields auto-introspection, cascading loadOptions + auto-reset, and .refine() formError.",
          "支持递归 z.array(z.object(...)) 子项字段自动内省、级联 loadOptions 自动重置以及 .refine() 表单级错误。",
        )}
        submitText={text("Save Webhook", "保存 Webhook")}
      />

      {savedPayload && (
        <pre
          data-testid="webhook-json"
          className="overflow-x-auto rounded-lg border border-border bg-muted/40 p-3 text-xs text-foreground"
        >
          {JSON.stringify(savedPayload, null, 2)}
        </pre>
      )}
    </div>
  );
}

function SparseFieldsUIOverrideDemo() {
  const { locale, isZh } = useStoryLocale();

  return <SparseFieldsUIOverrideDemoInner key={locale} isZh={isZh} />;
}

export const SparseFieldsUIOverride: Story = {
  args: {
    schema: webhookDtoSchema,
    onSubmit: () => undefined,
  },
  render: () => <SparseFieldsUIOverrideDemo />,
};

// 3. 3-Layer Precedence: Zod auto-introspection < .meta() < sparse fieldsUI
function createProfilePrecedenceSchema(isZh: boolean) {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return z.object({
    displayName: z
      .string()
      .min(2, t("Display name is required", "显示名称为必填项"))
      .default("Ada Lovelace")
      .meta(
        fieldMeta({
          order: 2,
          label: t("Full Name (from .meta)", "全名（来自 .meta）"),
          placeholder: t("Enter name from .meta", "输入来自 .meta 的姓名"),
        }),
      ),
    bio: z
      .string()
      .meta(
        fieldMeta({
          order: 3,
          label: t("Short Bio", "个人简介"),
          widget: "textarea",
          rows: 2,
        }),
      )
      .optional(),
    role: z
      .enum(["owner", "maintainer", "viewer"])
      .default("maintainer")
      .meta(
        fieldMeta({
          order: 1,
          label: t("Workspace Role", "工作区角色"),
        }),
      ),
  });
}

const profilePrecedenceSchema = createProfilePrecedenceSchema(false);

type ProfilePrecedenceValues = z.infer<typeof profilePrecedenceSchema>;

function getPrecedenceFieldsUI(isZh: boolean): FieldsUI<ProfilePrecedenceValues> {
  return {
    displayName: {
      order: 1,
      label: isZh ? "显示名称（由 fieldsUI 覆盖）" : "Display Name (Overridden by fieldsUI)",
      clearable: true,
    },
    role: {
      order: 2,
      options: isZh
        ? [
            { label: "所有者", value: "owner" },
            { label: "维护者", value: "maintainer" },
            { label: "访客", value: "viewer" },
          ]
        : undefined,
    },
  };
}

function MetaWithFieldsUIOverrideDemo() {
  const { locale, isZh, text } = useStoryLocale();
  const schema = React.useMemo(() => createProfilePrecedenceSchema(isZh), [isZh]);
  const fieldsUI = React.useMemo(() => getPrecedenceFieldsUI(isZh), [isZh]);

  return (
    <div className="max-w-xl" data-testid="precedence-demo">
      <SchemaForm
        key={locale}
        schema={schema}
        fieldsUI={fieldsUI}
        card
        cardTitle={text(
          "3-Layer Precedence (.meta() < fieldsUI)",
          "三层优先级（.meta() < fieldsUI）",
        )}
        cardDescription={text(
          "displayName uses fieldsUI label + order=1 over .meta() defaults; role keeps .meta() label while enum options come from Zod.",
          "displayName 使用 fieldsUI 的 label 和 order=1 覆盖 .meta() 默认值；role 保留 .meta() 标签，枚举选项来自 Zod。",
        )}
        submitText={text("Save Profile", "保存资料")}
        onSubmit={() => undefined}
      />
    </div>
  );
}

export const MetaWithFieldsUIOverride: Story = {
  args: {
    schema: profilePrecedenceSchema,
    onSubmit: () => undefined,
  },
  render: () => <MetaWithFieldsUIOverrideDemo />,
};

// 4. Rich Controls Showcase
function getPermissionTree(isZh: boolean): TreeNodeData[] {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    {
      id: "platform",
      label: t("Platform Core", "平台核心"),
      children: [
        { id: "ui-registry", label: t("UI Registry", "UI 注册表") },
        { id: "cms-kit", label: t("CMS Components", "CMS 组件") },
      ],
    },
    {
      id: "docs",
      label: t("Documentation", "文档中心"),
      children: [
        { id: "guides", label: t("Guides", "使用指南") },
        { id: "api-ref", label: t("API Reference", "API 参考") },
      ],
    },
  ];
}

function createRichWidgetsSchema(isZh: boolean) {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return z.object({
    reviewer: z.string().min(1, t("Select a reviewer", "请选择审核人")),
    scopes: z.array(z.string()).min(1, t("Choose at least one scope", "请至少选择一个模块范围")),
    scheduleWindow: z.tuple([z.string(), z.string()]).optional(),
    coverImage: z.array(z.custom<UploadFileItem>()).optional(),
    attachments: z.array(z.custom<UploadFileItem>()).optional(),
  });
}

const richWidgetsSchema = createRichWidgetsSchema(false);

type RichWidgetValues = z.infer<typeof richWidgetsSchema>;

function getRichFieldsUI(isZh: boolean): FieldsUI<RichWidgetValues> {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return {
    reviewer: {
      label: t("Lead Reviewer (Async)", "主审核人（异步）"),
      widget: "combobox",
      loadOptions: async () => {
        await new Promise((resolve) => setTimeout(resolve, 60));

        return [
          { label: "Elena Vance", value: "elena" },
          { label: "Marcus Chen", value: "marcus" },
          { label: "Sophia Patel", value: "sophia" },
        ];
      },
    },
    scopes: {
      label: t("Target Modules", "目标模块"),
      widget: "treeSelect",
      multiple: true,
      treeData: getPermissionTree(isZh),
    },
    scheduleWindow: {
      label: t("Publish Window", "发布窗口期"),
      widget: "dateRange",
      span: 2,
    },
    coverImage: {
      label: t("Cover Image", "封面图片"),
      widget: "image",
      multiple: false,
      uploadProps: { maxSize: 2 * 1024 * 1024 },
    },
    attachments: {
      label: t("Supporting Spec Files", "配套规范文档"),
      widget: "file",
      multiple: true,
      uploadProps: { accept: ".md,.pdf,.txt", maxCount: 3 },
    },
  };
}

export const DependenciesAndRichWidgets: Story = {
  args: {
    schema: richWidgetsSchema,
    onSubmit: () => undefined,
  },
  render: function DependenciesAndRichWidgetsStory() {
    const { locale, isZh, text } = useStoryLocale();
    const schema = React.useMemo(() => createRichWidgetsSchema(isZh), [isZh]);
    const fieldsUI = React.useMemo(() => getRichFieldsUI(isZh), [isZh]);

    return (
      <div className="max-w-2xl">
        <SchemaForm
          key={locale}
          schema={schema}
          fieldsUI={fieldsUI}
          columns={2}
          card
          cardTitle={text("Rich Controls Integration", "丰富控件集成")}
          cardDescription={text(
            "Combines async Combobox, TreeSelect, DateRangePicker, and FileUpload widgets.",
            "组合异步 Combobox、TreeSelect、DateRangePicker 与 FileUpload 控件。",
          )}
          initialValues={{
            reviewer: "elena",
            scopes: ["cms-kit"],
          }}
          onSubmit={() => undefined}
        />
      </div>
    );
  },
};

// 5. Custom Business Field Registry
interface ColorSwatchPreset {
  label: string;
  value: string;
}

interface ColorSwatchesWidgetProps {
  presets?: ReadonlyArray<ColorSwatchPreset>;
}

interface AssigneeMember {
  id: string;
  name: string;
  role: string;
}

interface AssigneePickerWidgetProps {
  members?: ReadonlyArray<AssigneeMember>;
}

interface PriorityLevelOption {
  level: number;
  label: string;
}

interface PriorityStepperWidgetProps {
  levels?: ReadonlyArray<PriorityLevelOption>;
}

function getDefaultColorPresets(isZh: boolean): ReadonlyArray<ColorSwatchPreset> {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    { label: t("Cobalt", "钴蓝"), value: "#2563eb" },
    { label: t("Emerald", "翠绿"), value: "#16a34a" },
    { label: t("Rose", "玫红"), value: "#e11d48" },
    { label: t("Amber", "琥珀"), value: "#d97706" },
  ];
}

function getDefaultMembers(isZh: boolean): ReadonlyArray<AssigneeMember> {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    { id: "u-alice", name: "Alice Lin", role: t("Design", "设计") },
    { id: "u-bob", name: "Bob Chen", role: t("Engineering", "工程") },
    { id: "u-claire", name: "Claire Wu", role: t("PM", "产品") },
  ];
}

function getDefaultPriorities(isZh: boolean): ReadonlyArray<PriorityLevelOption> {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return [
    { level: 1, label: t("P1 Urgent", "P1 紧急") },
    { level: 2, label: t("P2 High", "P2 高") },
    { level: 3, label: t("P3 Normal", "P3 普通") },
    { level: 4, label: t("P4 Low", "P4 低") },
  ];
}

const DEFAULT_COLOR_PRESETS = getDefaultColorPresets(false);
const DEFAULT_MEMBERS = getDefaultMembers(false);
const DEFAULT_PRIORITIES = getDefaultPriorities(false);

const colorSwatchesWidget = defineWidget<string, ColorSwatchesWidgetProps>({
  labelMode: "group",
  displayName: "ColorSwatchesWidget",
  render: ({ id, labelId, value, onChange, onBlur, disabled, describedBy, widgetProps }) => {
    const presets = widgetProps?.presets ?? DEFAULT_COLOR_PRESETS;

    return (
      <div
        id={id}
        role="group"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        className="flex flex-wrap items-center gap-2"
      >
        {presets.map((preset) => {
          const selected = value === preset.value;

          return (
            <button
              key={preset.value}
              type="button"
              disabled={disabled}
              aria-label={preset.label}
              aria-pressed={selected}
              onClick={() => {
                onChange(preset.value);
                onBlur();
              }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                selected
                  ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary"
                  : "border-border bg-background text-muted-foreground hover:border-foreground/40 hover:text-foreground"
              }`}
            >
              <span
                aria-hidden="true"
                className="size-3 rounded-full border border-black/15 dark:border-white/20"
                style={{ backgroundColor: preset.value }}
              />
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>
    );
  },
});

const assigneePickerWidget = defineWidget<string, AssigneePickerWidgetProps>({
  labelMode: "group",
  displayName: "AssigneePickerWidget",
  render: ({ id, labelId, value, onChange, onBlur, disabled, describedBy, widgetProps }) => {
    const members = widgetProps?.members ?? DEFAULT_MEMBERS;

    return (
      <div
        id={id}
        role="group"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        className="grid grid-cols-1 gap-2 sm:grid-cols-3"
      >
        {members.map((member) => {
          const selected = value === member.id;

          return (
            <button
              key={member.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => {
                onChange(member.id);
                onBlur();
              }}
              className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${
                selected
                  ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
              }`}
            >
              <span className="truncate font-medium text-foreground">{member.name}</span>
              <Badge variant={selected ? "default" : "secondary"}>{member.role}</Badge>
            </button>
          );
        })}
      </div>
    );
  },
});

const priorityStepperWidget = defineWidget<number, PriorityStepperWidgetProps>({
  labelMode: "group",
  displayName: "PriorityStepperWidget",
  render: ({ id, labelId, value, onChange, onBlur, disabled, describedBy, widgetProps }) => {
    const levels = widgetProps?.levels ?? DEFAULT_PRIORITIES;

    return (
      <div
        id={id}
        role="group"
        aria-labelledby={labelId}
        aria-describedby={describedBy}
        className="flex flex-wrap gap-1.5"
      >
        {levels.map((option) => {
          const selected = value === option.level;

          return (
            <Button
              key={option.level}
              type="button"
              size="sm"
              variant={selected ? "default" : "outline"}
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => {
                onChange(option.level);
                onBlur();
              }}
            >
              {option.label}
            </Button>
          );
        })}
      </div>
    );
  },
});

function createCustomBusinessSchema(isZh: boolean) {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return z.object({
    projectName: z
      .string()
      .min(2, t("Project name must be at least 2 characters", "项目名称至少需要 2 个字符"))
      .default("")
      .meta(
        fieldMeta({
          label: t("Project Name", "项目名称"),
          placeholder: t("e.g. Jolio Design Tokens", "例如：Jolio 设计 Token"),
          clearable: true,
        }),
      ),
    brandColor: z
      .string()
      .min(4)
      .default("#2563eb")
      .meta(
        fieldMeta({
          label: t("Brand Color", "品牌色"),
          widget: "colorSwatches",
          description: t(
            "Registered via SchemaFormProvider using defineWidget + labelMode: 'group'.",
            "通过 SchemaFormProvider 使用 defineWidget + labelMode: 'group' 注册。",
          ),
          widgetProps: {
            presets: getDefaultColorPresets(isZh),
          },
        }),
      ),
    reviewer: z
      .string()
      .min(1)
      .default("u-alice")
      .meta(
        fieldMeta({
          label: t("Reviewer", "审核人"),
          widget: "assigneePicker",
          description: t(
            "Business team picker widget with structured widgetProps.",
            "带有结构化 widgetProps 的业务团队选择器控件。",
          ),
          widgetProps: {
            members: getDefaultMembers(isZh),
          },
        }),
      ),
    priority: z
      .number()
      .min(1)
      .max(4)
      .default(2)
      .meta(
        fieldMeta({
          label: t("Priority", "优先级"),
          widget: "priorityStepper",
          description: t(
            "Registered at the form instance level via <SchemaForm widgets={...} />.",
            "通过 <SchemaForm widgets={...} /> 在表单实例层级注册。",
          ),
          widgetProps: {
            levels: getDefaultPriorities(isZh),
          },
        }),
      ),
    milestones: z
      .array(
        z.object({
          title: z
            .string()
            .min(1, t("Milestone title is required", "里程碑标题为必填项"))
            .meta(
              fieldMeta({
                label: t("Milestone Title", "里程碑标题"),
                placeholder: t("e.g. Public Beta", "例如：公测发布"),
              }),
            ),
          accent: z
            .string()
            .default("#16a34a")
            .meta(
              fieldMeta({
                label: t("Milestone Accent", "里程碑强调色"),
                widget: "colorSwatches",
                widgetProps: {
                  presets: [
                    { label: t("Mint", "薄荷绿"), value: "#16a34a" },
                    { label: t("Violet", "紫罗兰"), value: "#7c3aed" },
                    { label: t("Coral", "珊瑚橙"), value: "#f97316" },
                  ],
                },
              }),
            ),
        }),
      )
      .default([{ title: t("Beta Launch", "Beta 发布"), accent: "#16a34a" }])
      .meta(
        fieldMeta({
          label: t(
            "Milestones (Array Inherits Registered Widgets)",
            "里程碑（数组继承已注册控件）",
          ),
          addText: t("Add Milestone", "添加里程碑"),
        }),
      ),
  });
}

const customBusinessSchema = createCustomBusinessSchema(false);

type CustomBusinessValues = z.infer<typeof customBusinessSchema>;

function CustomBusinessWidgetsDemo() {
  const { locale, isZh, text } = useStoryLocale();
  const [submitted, setSubmitted] = React.useState<CustomBusinessValues | null>(null);
  const schema = React.useMemo(() => createCustomBusinessSchema(isZh), [isZh]);

  return (
    <div data-testid="custom-widgets-demo" className="max-w-2xl space-y-4">
      <SchemaFormProvider
        config={{
          widgets: {
            colorSwatches: colorSwatchesWidget,
            assigneePicker: assigneePickerWidget,
          },
        }}
      >
        <SchemaForm
          key={locale}
          schema={schema}
          widgets={{
            priorityStepper: priorityStepperWidget,
          }}
          card
          cardTitle={text("Custom Business Field Registry", "自定义业务字段注册表")}
          cardDescription={text(
            "Combines app-level SchemaFormProvider widgets, form-level widgets overrides, and ArrayWidget inheritance.",
            "结合应用级 SchemaFormProvider 控件、表单级 widgets 覆盖与 ArrayWidget 继承。",
          )}
          submitText={text("Save Project", "保存项目")}
          onSubmit={(values) => {
            setSubmitted(values);
          }}
        />
      </SchemaFormProvider>

      {submitted && (
        <pre
          data-testid="custom-widgets-json"
          className="overflow-x-auto rounded-lg border border-border bg-muted/40 p-3 text-xs text-foreground"
        >
          {JSON.stringify(submitted, null, 2)}
        </pre>
      )}
    </div>
  );
}

export const CustomBusinessWidgets: Story = {
  args: {
    schema: customBusinessSchema,
    onSubmit: () => undefined,
  },
  render: () => <CustomBusinessWidgetsDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scope = within(canvas.getByTestId("custom-widgets-demo"));

    await userEvent.type(scope.getByLabelText(/Project Name/), "Jolio Console");

    const brandColorGroup = scope.getByRole("group", { name: "Brand Color" });
    await userEvent.click(within(brandColorGroup).getByRole("button", { name: "Rose" }));

    const reviewerGroup = scope.getByRole("group", { name: "Reviewer" });
    await userEvent.click(within(reviewerGroup).getByRole("button", { name: /Bob Chen/ }));

    const priorityGroup = scope.getByRole("group", { name: "Priority" });
    await userEvent.click(within(priorityGroup).getByRole("button", { name: "P1 Urgent" }));

    const milestoneAccentGroup = scope.getByRole("group", { name: "Milestone Accent" });
    await userEvent.click(within(milestoneAccentGroup).getByRole("button", { name: "Violet" }));

    await userEvent.click(scope.getByRole("button", { name: "Save Project" }));

    const result = await scope.findByTestId("custom-widgets-json");
    await expect(result).toHaveTextContent('"projectName": "Jolio Console"');
    await expect(result).toHaveTextContent('"brandColor": "#e11d48"');
    await expect(result).toHaveTextContent('"reviewer": "u-bob"');
    await expect(result).toHaveTextContent('"priority": 1');
    await expect(result).toHaveTextContent('"accent": "#7c3aed"');
  },
};

// 6. Decoupled ProModal + SchemaForm CRUD Showcase
interface CrudRecord {
  id: string;
  name: string;
  role: "Admin" | "Editor" | "Viewer";
  active: boolean;
}

function createCrudSchema(isZh: boolean) {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return z.object({
    name: z
      .string()
      .min(2, t("Name is required", "姓名为必填项"))
      .default("")
      .meta(fieldMeta({ label: t("Full Name", "姓名"), placeholder: "Ada Lovelace" })),
    role: z
      .enum(["Admin", "Editor", "Viewer"])
      .default("Editor")
      .meta(fieldMeta({ label: t("Role", "角色") })),
    active: z
      .boolean()
      .default(true)
      .meta(
        fieldMeta({
          label: t("Account Enabled", "启用账号"),
          placeholder: t("Allow workspace sign-in", "允许登录工作区"),
        }),
      ),
  });
}

const crudSchema = createCrudSchema(false);

type CrudFormValues = z.infer<typeof crudSchema>;

function getCrudFieldsUI(isZh: boolean): FieldsUI<CrudFormValues> {
  return {
    role: {
      options: isZh
        ? [
            { label: "管理员", value: "Admin" },
            { label: "编辑", value: "Editor" },
            { label: "访客", value: "Viewer" },
          ]
        : undefined,
    },
  };
}

function ProModalCrudDemoInner({ isZh }: { isZh: boolean }) {
  const text = (en: string, zh: string) => (isZh ? zh : en);

  const roleLabels: Record<CrudRecord["role"], string> = {
    Admin: text("Admin", "管理员"),
    Editor: text("Editor", "编辑"),
    Viewer: text("Viewer", "访客"),
  };

  const [records, setRecords] = React.useState<CrudRecord[]>([
    { id: "M-1", name: "Elena Vance", role: "Admin", active: true },
    { id: "M-2", name: "Marcus Chen", role: "Editor", active: true },
  ]);

  const editingIdRef = React.useRef<string | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const schema = React.useMemo(() => createCrudSchema(isZh), [isZh]);
  const fieldsUI = React.useMemo(() => getCrudFieldsUI(isZh), [isZh]);

  const memberForm = useSchemaForm({
    schema,
    fieldsUI,
    onSubmit: async (values) => {
      const targetId = editingIdRef.current;

      if (targetId) {
        setRecords((prev) =>
          prev.map((row) =>
            row.id === targetId
              ? { ...row, name: values.name, role: values.role, active: Boolean(values.active) }
              : row,
          ),
        );
      } else {
        setRecords((prev) => [
          {
            id: `M-${prev.length + 1}`,
            name: values.name,
            role: values.role,
            active: Boolean(values.active),
          },
          ...prev,
        ]);
      }
    },
  });

  const modal = useModal<CrudRecord>({
    beforeOpen: (opts) => {
      const targetId = opts?.data?.id ?? null;
      editingIdRef.current = targetId;
      setEditingId(targetId);

      if (opts?.data) {
        memberForm.reset({
          name: opts.data.name,
          role: opts.data.role,
          active: opts.data.active,
        });
      } else {
        memberForm.reset();
      }
    },
    afterClose: () => {
      editingIdRef.current = null;
      setEditingId(null);
      memberForm.reset();
    },
  });

  return (
    <div className="max-w-xl space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">
          <StoryText en="Workspace Members" zh="工作区成员" />
        </h3>
        <Button
          type="button"
          size="sm"
          onClick={() =>
            void modal.openModal({
              title: text("New Member", "新建成员"),
              description: text(
                "Create flow resets SchemaForm to Zod defaults via beforeOpen/afterClose.",
                "新建流程通过 beforeOpen/afterClose 将 SchemaForm 重置为 Zod 默认值。",
              ),
            })
          }
        >
          <StoryText en="New Member" zh="新建成员" />
        </Button>
      </div>

      <div className="divide-y divide-border rounded-xl border border-border bg-card">
        {records.map((row) => (
          <div key={row.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
            <div className="flex items-center gap-2.5">
              <span className="font-medium text-foreground">{row.name}</span>
              <Badge variant="secondary">{roleLabels[row.role]}</Badge>
              {!row.active && (
                <Badge variant="outline">
                  <StoryText en="Disabled" zh="已禁用" />
                </Badge>
              )}
            </div>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() =>
                void modal.openModal({
                  title: text(`Edit ${row.name}`, `编辑 ${row.name}`),
                  description: text(
                    "Hydrated via beforeOpen + Sheet drawer.",
                    "通过 beforeOpen 预填充 + 侧边抽屉展示。",
                  ),
                  data: row,
                })
              }
            >
              <StoryText en="Edit" zh="编辑" />
            </Button>
          </div>
        ))}
      </div>

      <ProModal<CrudRecord>
        {...modal.modalProps}
        variant={editingId ? "sheet" : "dialog"}
        size="md"
        destroyOnClose
        confirmText={
          editingId ? text("Save Changes", "保存修改") : text("Create Member", "创建成员")
        }
        onConfirm={async (close) => {
          const valid = await memberForm.submit();

          if (valid) {
            close();
          }
        }}
      >
        <SchemaFormRenderer form={memberForm} hideFooter />
      </ProModal>
    </div>
  );
}

function ProModalCrudDemo() {
  const { locale, isZh } = useStoryLocale();

  return <ProModalCrudDemoInner key={locale} isZh={isZh} />;
}

export const WithProModalCrud: Story = {
  args: {
    schema: crudSchema,
    onSubmit: () => undefined,
  },
  render: () => <ProModalCrudDemo />,
};

function createValidationTriggerSchema(isZh: boolean) {
  const t = (en: string, zh: string) => (isZh ? zh : en);

  return z.object({
    instantCode: z
      .string()
      .min(4, t("Instant code requires at least 4 characters", "即时校验码至少需要 4 个字符"))
      .default("")
      .meta(
        fieldMeta({
          label: t("Instant Code (onChange)", "即时校验码（onChange）"),
          validatorTrigger: "onChange",
          placeholder: t("Type 4+ characters", "输入至少 4 个字符"),
        }),
      ),
    debouncedHandle: z
      .string()
      .min(3, t("Handle must be at least 3 characters", "标识符至少需要 3 个字符"))
      .default("")
      .meta(
        fieldMeta({
          label: t("Debounced Handle (120ms)", "防抖标识符（120ms）"),
          validatorTrigger: ["onChange", "onBlur"],
          validateDebounce: 120,
          placeholder: "e.g. jolio-ui",
        }),
      ),
    submitOnlyNote: z
      .string()
      .min(5, t("Submit-only note requires 5 characters", "提交校验备注需要至少 5 个字符"))
      .default("")
      .meta(
        fieldMeta({
          label: t("Submit-Only Note (onSubmit)", "仅提交校验备注（onSubmit）"),
          validatorTrigger: "onSubmit",
          reValidateTrigger: "onBlur",
          placeholder: t("Only validates on submit", "仅在提交时触发校验"),
        }),
      ),
  });
}

const validationTriggerSchema = createValidationTriggerSchema(false);

function ValidationTriggersDemo() {
  const { locale, isZh, text } = useStoryLocale();
  const [submitted, setSubmitted] = React.useState(false);
  const schema = React.useMemo(() => createValidationTriggerSchema(isZh), [isZh]);

  return (
    <div className="max-w-xl space-y-3" data-testid="validation-triggers-demo">
      <SchemaForm
        key={locale}
        schema={schema}
        validatorTrigger="onBlur"
        reValidateTrigger="onChange"
        card
        cardTitle={text("Validation Trigger Matrix", "校验触发时机矩阵")}
        cardDescription={text(
          "Combines form-level onBlur with field-level onChange, array ['onChange', 'onBlur'], validateDebounce, and onSubmit overrides.",
          "结合表单级 onBlur 与字段级 onChange、数组 ['onChange', 'onBlur']、validateDebounce 以及 onSubmit 覆盖。",
        )}
        submitText={text("Verify Triggers", "验证触发器")}
        onSubmit={() => setSubmitted(true)}
      />
      {submitted && (
        <div data-testid="triggers-submitted" className="text-xs font-medium text-foreground">
          <StoryText en="Triggers verified!" zh="触发器校验通过！" />
        </div>
      )}
    </div>
  );
}

export const ValidationTriggers: Story = {
  args: {
    schema: validationTriggerSchema,
    onSubmit: () => undefined,
  },
  render: () => <ValidationTriggersDemo />,
};

export const Interactive: Story = {
  args: {
    schema: zodMetaArticleSchema,
    onSubmit: () => undefined,
  },
  render: () => (
    <div className="space-y-8">
      <ZodMetaFirstDemo />
      <SparseFieldsUIOverrideDemo />
      <MetaWithFieldsUIOverrideDemo />
      <ValidationTriggersDemo />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    // 1. Default validatorTrigger="onSubmit": blurring empty Title does not prematurely show error
    const titleInput = canvas.getByLabelText(/Title/);
    await userEvent.click(titleInput);
    await userEvent.tab();
    await expect(canvas.queryByText("Title must be at least 3 characters")).not.toBeInTheDocument();

    // 2. Typing title auto-derives URL Slug
    await userEvent.type(titleInput, "  Jolio Design Notes  ");
    const slugEl = canvas.getByRole("textbox", { name: /^URL Slug/ });

    if (!(slugEl instanceof HTMLInputElement)) {
      throw new Error("Expected URL Slug HTMLInputElement");
    }

    const slugInput = slugEl;

    await waitFor(() => {
      expect(slugInput.value).toBe("jolio-design-notes");
    });

    // 3. Manually editing slug freezes derivation on subsequent title edits
    await userEvent.clear(slugInput);
    await userEvent.type(slugInput, "custom-jolio-slug");
    await userEvent.clear(titleInput);
    await userEvent.type(titleInput, "Another Article Heading");
    await expect(slugInput.value).toBe("custom-jolio-slug");

    // 4. SelectWidget ClearButton A2 hover/focus same-slot reveal & restore
    const categoryClear = canvas.getByRole("button", { name: "Clear Category" });
    await expect(categoryClear).not.toBeVisible();
    const categorySelectWrap = categoryClear.closest('[data-slot="schema-form-select"]');

    if (!(categorySelectWrap instanceof HTMLElement)) {
      throw new Error("Expected SchemaForm select wrapper element");
    }

    await userEvent.hover(categorySelectWrap);
    await waitFor(() => {
      expect(categoryClear).toBeVisible();
    });
    await userEvent.click(categoryClear);
    await waitFor(() => {
      expect(canvas.queryByRole("button", { name: "Clear Category" })).not.toBeInTheDocument();
    });
    const categoryTrigger = canvas.getByRole("combobox", { name: /^Category/ });
    await userEvent.click(categoryTrigger);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole("option", { name: "Design System" }));

    // 5. Function dependency inside wrapper chain .meta().optional(): External Canonical reveals Canonical URL
    await expect(canvas.queryByLabelText(/Canonical URL/)).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("radio", { name: "External Canonical" }));
    await expect(canvas.getByLabelText(/Canonical URL/)).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/Canonical URL/), "https://jolio.dev/posts/custom");

    // 6. Collapsible section auto-expands & focuses error when submitting with invalid seoKeywords
    await expect(canvas.queryByLabelText(/SEO Keywords/)).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Publish" }));
    const keywordsInput = await canvas.findByLabelText(/SEO Keywords/);
    await waitFor(() => {
      expect(keywordsInput).toBeVisible();
      expect(canvas.getByText("SEO keywords must be at least 2 characters")).toBeVisible();
    });
    await userEvent.type(keywordsInput, "react, zod, tanstack");

    // 7. Valid Publish submit
    await userEvent.click(canvas.getByRole("button", { name: "Publish" }));
    const output = await canvas.findByTestId("submitted-json");
    await expect(output).toHaveTextContent('"category": "design"');
    await expect(output).toHaveTextContent('"slug": "custom-jolio-slug"');
    await expect(output).toHaveTextContent('"seoKeywords": "react, zod, tanstack"');

    // 8. Webhook SparseFieldsUI + recursive array itemFields + .refine() formError + Server setFieldError
    await userEvent.click(canvas.getByRole("button", { name: "Simulate Server Error" }));
    await expect(canvas.getByText("Server rejected duplicate endpoint")).toBeVisible();

    const confirmSecretInput = canvas.getByLabelText(/Confirm Secret/);
    await userEvent.clear(confirmSecretInput);
    await userEvent.type(confirmSecretInput, "mismatch-secret");
    await userEvent.click(canvas.getByRole("button", { name: "Save Webhook" }));
    await waitFor(() => {
      expect(canvas.getByText("Signing secret and confirmation secret do not match")).toBeVisible();
    });

    await userEvent.clear(confirmSecretInput);
    await userEvent.type(confirmSecretInput, "super-secret-1");

    // Recursive ArrayWidget itemFields auto-introspected from z.array(z.object(...))
    await userEvent.click(canvas.getByRole("button", { name: "Add Header" }));
    await expect(canvas.getByText("Item #2")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove item 2" }));
    await expect(canvas.queryByText("Item #2")).not.toBeInTheDocument();

    // Cascading dependency reset on Cloud Region change
    await userEvent.click(canvas.getByRole("button", { name: "Save Webhook" }));
    const webhookOut = await canvas.findByTestId("webhook-json");
    await expect(webhookOut).toHaveTextContent('"zone": "us-east-1"');

    // 9. Verify 3-layer precedence (.meta() < fieldsUI) ordering & label override
    const precedenceScope = within(canvas.getByTestId("precedence-demo"));
    await expect(
      precedenceScope.getByLabelText(/Display Name \(Overridden by fieldsUI\)/),
    ).toHaveValue("Ada Lovelace");

    // 10. Verify field-level validatorTrigger (onChange / debounced array / onSubmit)
    const triggerScope = within(canvas.getByTestId("validation-triggers-demo"));
    const instantInput = triggerScope.getByLabelText(/Instant Code \(onChange\)/);
    await userEvent.type(instantInput, "ab");
    await waitFor(async () => {
      await expect(
        triggerScope.getByText("Instant code requires at least 4 characters"),
      ).toBeVisible();
    });
    await userEvent.type(instantInput, "cd");
    await waitFor(async () => {
      await expect(
        triggerScope.queryByText("Instant code requires at least 4 characters"),
      ).not.toBeInTheDocument();
    });

    const submitOnlyInput = triggerScope.getByLabelText(/Submit-Only Note \(onSubmit\)/);
    await userEvent.type(submitOnlyInput, "hi");
    await userEvent.tab();
    await expect(
      triggerScope.queryByText("Submit-only note requires 5 characters"),
    ).not.toBeInTheDocument();

    const debouncedInput = triggerScope.getByLabelText(/Debounced Handle \(120ms\)/);
    await userEvent.type(debouncedInput, "ok");
    await waitFor(async () => {
      await expect(triggerScope.getByText("Handle must be at least 3 characters")).toBeVisible();
    });
    await userEvent.type(debouncedInput, "-team");

    await userEvent.click(triggerScope.getByRole("button", { name: "Verify Triggers" }));
    await waitFor(async () => {
      await expect(triggerScope.getByText("Submit-only note requires 5 characters")).toBeVisible();
    });

    await userEvent.type(submitOnlyInput, " ready");
    await userEvent.click(triggerScope.getByRole("button", { name: "Verify Triggers" }));
    await waitFor(async () => {
      await expect(triggerScope.getByTestId("triggers-submitted")).toBeVisible();
    });
  },
};

const passthroughSchema = z.object({
  secret: z
    .string()
    .min(1)
    .default("hidden-toggle")
    .meta(
      fieldMeta({
        label: "Secret (no eye)",
        widget: "password",
        widgetProps: {
          passwordToggle: false,
          autoComplete: "new-password",
        },
      }),
    ),
  mergedInput: z
    .string()
    .default("hello")
    .meta(
      fieldMeta({
        label: "Merged Input",
        widget: "input",
        widgetProps: {
          maxLength: 12,
        },
      }),
    ),
  role: z.enum(["admin", "editor", "viewer"]).default("editor"),
  tags: z.array(z.string()).default(["alpha", "beta", "gamma"]),
  cadence: z.union([z.literal("monthly"), z.literal("yearly")]).default("monthly"),
  channels: z.array(z.enum(["email", "sms", "push"])).default(["email"]),
  items: z
    .array(
      z.object({
        title: z.string().default("First"),
      }),
    )
    .default([{ title: "First" }]),
});

export const WidgetPropsPassthrough: Story = {
  args: {
    schema: passthroughSchema,
    onSubmit: () => undefined,
  },
  render: function WidgetPropsPassthroughStory() {
    const { text } = useStoryLocale();

    return (
      <div className="max-w-2xl" data-testid="widget-props-passthrough">
        <SchemaForm
          schema={passthroughSchema}
          fieldsUI={{
            mergedInput: {
              label: text("Merged Input", "合并透传输入框"),
              widget: "input",
              widgetProps: {
                placeholder: text("Merged placeholder", "合并后的占位提示"),
              },
            },
            role: {
              label: text("Role (searchable select)", "角色（可搜索下拉）"),
              widget: "select",
              widgetProps: {
                searchable: true,
                renderOption: (opt) => <span className="font-medium">{opt.label}</span>,
              },
            },
            tags: {
              label: text("Tags (maxTagCount)", "标签（数量折叠）"),
              widget: "combobox",
              multiple: true,
              options: [
                { label: "Alpha", value: "alpha" },
                { label: "Beta", value: "beta" },
                { label: "Gamma", value: "gamma" },
                { label: "Delta", value: "delta" },
              ],
              widgetProps: {
                maxTagCount: 2,
              },
            },
            cadence: {
              label: text("Cadence (button radio)", "周期（按钮单选）"),
              widget: "radio",
              widgetProps: {
                optionType: "button",
                size: "sm",
              },
            },
            channels: {
              label: text("Channels (showCheckAll)", "渠道（全选复选组）"),
              widget: "checkbox",
              widgetProps: {
                showCheckAll: true,
                checkAllLabel: text("All channels", "全部渠道"),
              },
            },
            items: {
              label: text("Entries (custom array)", "条目（自定义数组）"),
              widget: "array",
              widgetProps: {
                columns: 1,
                sortable: false,
                emptyText: text("No entries yet", "暂无条目"),
                itemTitle: (idx) => `Entry #${idx + 1}`,
              },
            },
          }}
          onSubmit={() => {}}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scope = within(canvas.getByTestId("widget-props-passthrough"));

    const secretInput = scope.getByLabelText(/Secret \(no eye\)/);
    await expect(secretInput).toHaveAttribute("type", "password");
    const secretWrapper = secretInput.closest('[data-slot="input-wrapper"]');
    await expect(secretWrapper).toBeNull();
    await expect(canvasElement.querySelector('[data-slot="input-password-toggle"]')).toBeNull();

    const mergedInput = scope.getByLabelText(/Merged Input/);
    await expect(mergedInput).toHaveAttribute("maxlength", "12");
    await expect(mergedInput).toHaveAttribute("placeholder", "Merged placeholder");

    await expect(scope.getByText("+1")).toBeVisible();
    await expect(scope.getByRole("radio", { name: "Yearly" })).toBeVisible();
    await expect(scope.getByRole("checkbox", { name: "All channels" })).toHaveAttribute(
      "data-indeterminate",
    );
    await expect(scope.getByText("Entry #1")).toBeVisible();
    await expect(scope.queryByRole("button", { name: /Move item/ })).not.toBeInTheDocument();
  },
};
