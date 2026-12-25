import * as React from "react";
import { DocsContext, Source } from "@storybook/addon-docs/blocks";
import { NAVIGATE_URL } from "storybook/internal/core-events";
import enMessages from "./locales/en.json";
import {
  MESSAGE_CATALOG,
  normalizeDocsLocaleSetting,
  normalizeDocsThemeSetting,
  resolveDocsLocale,
  type DocsGlobalInput,
  type DocsLocale,
  type DocsLocaleSetting,
  type DocsMessageKey,
  type DocsThemeSetting,
} from "./story-label-i18n";

export type { DocsGlobalInput, DocsLocaleSetting, DocsMessageKey, DocsThemeSetting };

export { normalizeDocsLocaleSetting, normalizeDocsThemeSetting };

interface DocsI18nContextValue {
  locale: DocsLocale;
  t: (key: DocsMessageKey) => string;
}

const DocsI18nContext = React.createContext<DocsI18nContextValue>({
  locale: "en",
  t: (key) => enMessages[key],
});

export function DocsI18nProvider({
  localeSetting = "system",
  children,
}: {
  localeSetting?: DocsLocaleSetting;
  children: React.ReactNode;
}) {
  const locale = resolveDocsLocale(localeSetting);

  const value = React.useMemo<DocsI18nContextValue>(() => {
    const messages = MESSAGE_CATALOG[locale];

    return {
      locale,
      t: (key) => messages[key],
    };
  }, [locale]);

  return <DocsI18nContext.Provider value={value}>{children}</DocsI18nContext.Provider>;
}

export function useDocsI18n(): DocsI18nContextValue {
  return React.useContext(DocsI18nContext);
}

/** Internal Storybook navigation link using core `NAVIGATE_URL` channel transitions. */
function DocsLink({ path, children }: { path: string; children: React.ReactNode }) {
  const docsContext = React.useContext(DocsContext);
  const href = `?path=${path}`;

  return (
    <a
      href={href}
      onClick={(event) => {
        if (
          event.button === 0 &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.shiftKey
        ) {
          event.preventDefault();
          docsContext.channel.emit(NAVIGATE_URL, href);
        }
      }}
    >
      {children}
    </a>
  );
}

export interface DocsLinkItem {
  label: string;
  path: string;
}

export function DocsLinkList({
  label,
  items,
}: {
  label: string;
  items: ReadonlyArray<DocsLinkItem>;
}) {
  return (
    <p>
      <strong>{label}:</strong>{" "}
      {items.map((item, idx) => (
        <React.Fragment key={item.path}>
          {idx > 0 && " · "}
          <DocsLink path={item.path}>{item.label}</DocsLink>
        </React.Fragment>
      ))}
    </p>
  );
}

function ComponentLinkList({
  prefix,
  items,
}: {
  prefix: "ui" | "ai" | "cms";
  items: ReadonlyArray<{ label: string; slug: string }>;
}) {
  return (
    <>
      {items.map((item, idx) => (
        <React.Fragment key={item.slug}>
          {idx > 0 && ", "}
          <DocsLink path={`/docs/${prefix}-${item.slug}--docs`}>
            <code>{item.label}</code>
          </DocsLink>
        </React.Fragment>
      ))}
    </>
  );
}

const UI_GENERAL_ITEMS = [
  { label: "Accordion", slug: "accordion" },
  { label: "AspectRatio", slug: "aspectratio" },
  { label: "Button", slug: "button" },
  { label: "ButtonGroup", slug: "buttongroup" },
  { label: "Card", slug: "card" },
  { label: "Collapsible", slug: "collapsible" },
  { label: "Direction", slug: "direction" },
  { label: "Resizable", slug: "resizable" },
  { label: "ScrollArea", slug: "scrollarea" },
  { label: "Separator", slug: "separator" },
];

const UI_FORMS_ITEMS = [
  { label: "Checkbox", slug: "checkbox" },
  { label: "CheckboxGroup", slug: "checkboxgroup" },
  { label: "Combobox", slug: "combobox" },
  { label: "DatePicker", slug: "datepicker" },
  { label: "DateTimePicker", slug: "datetimepicker" },
  { label: "Field", slug: "field" },
  { label: "Input", slug: "input" },
  { label: "InputGroup", slug: "inputgroup" },
  { label: "InputOTP", slug: "inputotp" },
  { label: "Label", slug: "label" },
  { label: "NativeSelect", slug: "nativeselect" },
  { label: "RadioGroup", slug: "radiogroup" },
  { label: "Select", slug: "select" },
  { label: "Slider", slug: "slider" },
  { label: "Switch", slug: "switch" },
  { label: "Textarea", slug: "textarea" },
  { label: "Toggle", slug: "toggle" },
  { label: "ToggleGroup", slug: "togglegroup" },
];

const UI_OVERLAYS_ITEMS = [
  { label: "Alert", slug: "alert" },
  { label: "AlertDialog", slug: "alertdialog" },
  { label: "Dialog", slug: "dialog" },
  { label: "Drawer", slug: "drawer" },
  { label: "HoverCard", slug: "hovercard" },
  { label: "Popover", slug: "popover" },
  { label: "Progress", slug: "progress" },
  { label: "Sheet", slug: "sheet" },
  { label: "Skeleton", slug: "skeleton" },
  { label: "Spinner", slug: "spinner" },
  { label: "Toast", slug: "toast" },
  { label: "Tooltip", slug: "tooltip" },
];

const UI_NAV_ITEMS = [
  { label: "Breadcrumb", slug: "breadcrumb" },
  { label: "Command", slug: "command" },
  { label: "ContextMenu", slug: "contextmenu" },
  { label: "DropdownMenu", slug: "dropdownmenu" },
  { label: "Menubar", slug: "menubar" },
  { label: "NavigationMenu", slug: "navigationmenu" },
  { label: "Pagination", slug: "pagination" },
  { label: "Sidebar", slug: "sidebar" },
  { label: "Tabs", slug: "tabs" },
];

const UI_DISPLAY_ITEMS = [
  { label: "Avatar", slug: "avatar" },
  { label: "Badge", slug: "badge" },
  { label: "Calendar", slug: "calendar" },
  { label: "Carousel", slug: "carousel" },
  { label: "Chart", slug: "chart" },
  { label: "DataTable", slug: "datatable" },
  { label: "Empty", slug: "empty" },
  { label: "Item", slug: "item" },
  { label: "Kbd", slug: "kbd" },
  { label: "Table", slug: "table" },
  { label: "Tag", slug: "tag" },
  { label: "Tree", slug: "tree" },
  { label: "Typography", slug: "typography" },
];

const AI_ITEMS = [
  { label: "Attachment", slug: "attachment" },
  { label: "Bubble", slug: "bubble" },
  { label: "CodeBlock", slug: "codeblock" },
  { label: "Marker", slug: "marker" },
  { label: "Message", slug: "message" },
  { label: "MessageScroller", slug: "messagescroller" },
  { label: "Questionnaire", slug: "questionnaire" },
  { label: "Trace", slug: "trace" },
];

const CMS_ITEMS = [
  { label: "FileUpload", slug: "fileupload" },
  { label: "ProDescriptions", slug: "prodescriptions" },
  { label: "ProModal", slug: "promodal" },
  { label: "ProTable", slug: "protable" },
  { label: "RowActionBar", slug: "rowactionbar" },
  { label: "SchemaForm", slug: "schemaform" },
  { label: "SearchForm", slug: "searchform" },
  { label: "TreeSelect", slug: "treeselect" },
];

export function IntroductionDoc() {
  const { locale, t } = useDocsI18n();
  const isZh = locale === "zh";

  return (
    <>
      <h1>{t("intro.title")}</h1>
      <p>{t("intro.lead")}</p>
      <p>
        <DocsLink path="/docs/installation--docs">
          {isZh ? "快速安装指南 →" : "Installation Guide →"}
        </DocsLink>
        {" · "}
        <DocsLink path="/docs/hooks-overview--docs">
          {isZh ? "Hooks 文档总览 →" : "Hooks Documentation →"}
        </DocsLink>
        {" · "}
        <a href="https://github.com/JsonLee12138/jolio" target="_blank" rel="noopener noreferrer">
          GitHub ↗
        </a>
      </p>

      <h2>{t("intro.archTitle")}</h2>
      <p>{t("intro.archDesc")}</p>
      <ul>
        <li>{t("intro.archZeroBundle")}</li>
        <li>{t("intro.archCatalog")}</li>
        <li>{t("intro.archMotion")}</li>
        <li>{t("intro.archTheme")}</li>
        <li>{t("intro.archBuild")}</li>
      </ul>

      <h2>{t("intro.catalogTitle")}</h2>
      <p>{t("intro.catalogDesc")}</p>

      <h3>{t("intro.uiHeading")}</h3>
      <table>
        <thead>
          <tr>
            <th>{t("common.category")}</th>
            <th>{t("common.count")}</th>
            <th>{t("common.components")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>{isZh ? "通用与布局" : "General & Layout"}</strong>
            </td>
            <td>10</td>
            <td>
              <ComponentLinkList prefix="ui" items={UI_GENERAL_ITEMS} />
            </td>
          </tr>
          <tr>
            <td>
              <strong>{isZh ? "表单与输入" : "Forms & Inputs"}</strong>
            </td>
            <td>18</td>
            <td>
              <ComponentLinkList prefix="ui" items={UI_FORMS_ITEMS} />
            </td>
          </tr>
          <tr>
            <td>
              <strong>{isZh ? "反馈与浮层" : "Feedback & Overlays"}</strong>
            </td>
            <td>12</td>
            <td>
              <ComponentLinkList prefix="ui" items={UI_OVERLAYS_ITEMS} />
            </td>
          </tr>
          <tr>
            <td>
              <strong>{isZh ? "导航与菜单" : "Navigation & Menus"}</strong>
            </td>
            <td>9</td>
            <td>
              <ComponentLinkList prefix="ui" items={UI_NAV_ITEMS} />
            </td>
          </tr>
          <tr>
            <td>
              <strong>{isZh ? "数据展示" : "Data Display"}</strong>
            </td>
            <td>13</td>
            <td>
              <ComponentLinkList prefix="ui" items={UI_DISPLAY_ITEMS} />
            </td>
          </tr>
        </tbody>
      </table>

      <h3>{t("intro.aiHeading")}</h3>
      <table>
        <thead>
          <tr>
            <th>{t("common.category")}</th>
            <th>{t("common.count")}</th>
            <th>{t("common.components")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>{isZh ? "AI 与代码块" : "AI & Code Blocks"}</strong>
            </td>
            <td>8</td>
            <td>
              <ComponentLinkList prefix="ai" items={AI_ITEMS} />
            </td>
          </tr>
        </tbody>
      </table>

      <h3>{t("intro.cmsHeading")}</h3>
      <table>
        <thead>
          <tr>
            <th>{t("common.category")}</th>
            <th>{t("common.count")}</th>
            <th>{t("common.components")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>{isZh ? "CMS 中后台流" : "CMS Business Flow"}</strong>
            </td>
            <td>8</td>
            <td>
              <ComponentLinkList prefix="cms" items={CMS_ITEMS} />
            </td>
          </tr>
        </tbody>
      </table>

      <h3>{t("intro.hooksHeading")}</h3>
      <table>
        <thead>
          <tr>
            <th>{t("common.hook")}</th>
            <th>{t("common.relatedComponents")}</th>
            <th>{t("common.purpose")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-usemodal-useconfirm--docs">
                <code>useModal</code>, <code>useConfirm</code>
              </DocsLink>
            </td>
            <td>
              <DocsLink path="/docs/cms-promodal--docs">ProModal</DocsLink>
            </td>
            <td>{t("hooks.modal.lead")}</td>
          </tr>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-useschemaform--docs">
                <code>useSchemaForm</code>
              </DocsLink>
            </td>
            <td>
              <DocsLink path="/docs/cms-schemaform--docs">SchemaForm</DocsLink>
              {" · "}
              <DocsLink path="/docs/cms-promodal--docs">ProModal</DocsLink>
            </td>
            <td>{t("hooks.form.lead")}</td>
          </tr>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-useprotablequery-usecolumnsettings--docs">
                <code>useProTableQuery</code>, <code>useColumnSettings</code>
              </DocsLink>
            </td>
            <td>
              <DocsLink path="/docs/cms-protable--docs">ProTable</DocsLink>
            </td>
            <td>{t("hooks.table.lead")}</td>
          </tr>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-userowactionbar--docs">
                <code>useRowActionBar</code>
              </DocsLink>
            </td>
            <td>
              <DocsLink path="/docs/cms-rowactionbar--docs">RowActionBar</DocsLink>
            </td>
            <td>{t("hooks.action.lead")}</td>
          </tr>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-utilities--docs">
                <code>useIsMobile</code>, <code>useHighlightedCode</code>,{" "}
                <code>useComboboxAnchor</code>
              </DocsLink>
            </td>
            <td>
              <DocsLink path="/docs/ui-sidebar--docs">Sidebar</DocsLink>
              {" · "}
              <DocsLink path="/docs/ai-codeblock--docs">CodeBlock</DocsLink>
              {" · "}
              <DocsLink path="/docs/ui-combobox--docs">Combobox</DocsLink>
            </td>
            <td>{t("hooks.utils.lead")}</td>
          </tr>
        </tbody>
      </table>
    </>
  );
}

const LOCAL_COMPONENTS_JSON = `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-nova",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {
    "@jolio": "http://localhost:6006/r/{name}.json"
  }
}`;

const PROD_COMPONENTS_JSON = `{
  "registries": {
    "@jolio": "https://jolio.jsonlee12138.com/r/{name}.json"
  }
}`;

const APP_PROVIDERS_CODE = `import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AnimateUIProvider tempo={1}>
      <ReducedMotionConfig>{children}</ReducedMotionConfig>
    </AnimateUIProvider>
  );
}`;

export function InstallationDoc() {
  const { locale, t } = useDocsI18n();
  const isZh = locale === "zh";

  return (
    <>
      <h1>{t("install.title")}</h1>
      <p>{t("install.lead")}</p>
      <DocsLinkList
        label={t("common.relatedComponents")}
        items={[
          { label: isZh ? "组件目录总览" : "Introduction", path: "/docs/introduction--docs" },
          { label: "UI/Button", path: "/docs/ui-button--docs" },
          { label: "CMS/ProTable", path: "/docs/cms-protable--docs" },
          { label: "Hooks/Overview", path: "/docs/hooks-overview--docs" },
        ]}
      />

      <h2>{t("install.step1")}</h2>
      <p>{t("install.step1Desc")}</p>
      <h3>{t("install.localUrl")}</h3>
      <Source language="json" code={LOCAL_COMPONENTS_JSON} />
      <h3>{t("install.prodUrl")}</h3>
      <Source language="json" code={PROD_COMPONENTS_JSON} />

      <h2>{t("install.step2")}</h2>
      <p>{t("install.step2Desc")}</p>
      <Source
        language="bash"
        code="pnpm dlx shadcn@latest add @jolio/button @jolio/dialog @jolio/accordion"
      />
      <p>{t("install.themeDesc")}</p>
      <Source language="bash" code="pnpm dlx shadcn@latest add @jolio/theme" />

      <h2>{t("install.step3")}</h2>
      <p>{t("install.step3Desc")}</p>
      <Source language="tsx" code={APP_PROVIDERS_CODE} />

      <h2>{t("install.step4")}</h2>
      <p>{t("install.step4Desc")}</p>
      <Source language="bash" code="pnpm run build:registry" />
    </>
  );
}

export function HooksOverviewDoc() {
  const { t } = useDocsI18n();

  return (
    <>
      <h1>{t("hooks.overview.title")}</h1>
      <p>{t("hooks.overview.lead")}</p>

      <h2>{t("hooks.overview.tableTitle")}</h2>
      <table>
        <thead>
          <tr>
            <th>{t("common.hook")}</th>
            <th>{t("common.importPath")}</th>
            <th>{t("common.relatedComponents")}</th>
            <th>{t("common.purpose")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-usemodal-useconfirm--docs">
                <code>useModal</code> / <code>useConfirm</code>
              </DocsLink>
            </td>
            <td>
              <code>@/components/cms/pro-modal</code>
            </td>
            <td>
              <DocsLink path="/docs/cms-promodal--docs">ProModal</DocsLink>
            </td>
            <td>{t("hooks.modal.lead")}</td>
          </tr>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-useschemaform--docs">
                <code>useSchemaForm</code>
              </DocsLink>
            </td>
            <td>
              <code>@/components/cms/schema-form</code>
            </td>
            <td>
              <DocsLink path="/docs/cms-schemaform--docs">SchemaForm</DocsLink>
              {" · "}
              <DocsLink path="/docs/cms-promodal--docs">ProModal</DocsLink>
            </td>
            <td>{t("hooks.form.lead")}</td>
          </tr>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-useprotablequery-usecolumnsettings--docs">
                <code>useProTableQuery</code> / <code>useColumnSettings</code>
              </DocsLink>
            </td>
            <td>
              <code>@/components/cms/pro-table</code>
            </td>
            <td>
              <DocsLink path="/docs/cms-protable--docs">ProTable</DocsLink>
            </td>
            <td>{t("hooks.table.lead")}</td>
          </tr>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-userowactionbar--docs">
                <code>useRowActionBar</code>
              </DocsLink>
            </td>
            <td>
              <code>@/components/cms/row-action-bar</code>
            </td>
            <td>
              <DocsLink path="/docs/cms-rowactionbar--docs">RowActionBar</DocsLink>
            </td>
            <td>{t("hooks.action.lead")}</td>
          </tr>
          <tr>
            <td>
              <DocsLink path="/docs/hooks-utilities--docs">
                <code>useIsMobile</code> / <code>useHighlightedCode</code> /{" "}
                <code>useComboboxAnchor</code>
              </DocsLink>
            </td>
            <td>
              <code>@/hooks/*</code>, <code>@/components/ui/combobox</code>
            </td>
            <td>
              <DocsLink path="/docs/ui-sidebar--docs">Sidebar</DocsLink>
              {" · "}
              <DocsLink path="/docs/ai-codeblock--docs">CodeBlock</DocsLink>
              {" · "}
              <DocsLink path="/docs/ui-combobox--docs">Combobox</DocsLink>
            </td>
            <td>{t("hooks.utils.lead")}</td>
          </tr>
        </tbody>
      </table>

      <h2>{t("hooks.overview.archTitle")}</h2>
      <p>{t("hooks.overview.archIntro")}</p>
      <ul>
        <li>{t("hooks.overview.archModal")}</li>
        <li>{t("hooks.overview.archTable")}</li>
        <li>{t("hooks.overview.archForm")}</li>
      </ul>
    </>
  );
}

const USE_MODAL_EXAMPLE = `import { ProModal, useModal } from "@/components/cms/pro-modal";
import { fieldMeta, SchemaFormRenderer, useSchemaForm } from "@/components/cms/schema-form";
import { z } from "zod";

const memberSchema = z.object({
  name: z.string().min(2).default("").meta(fieldMeta({ label: "Full Name" })),
  role: z.enum(["Admin", "Editor", "Viewer"]).default("Editor"),
});

export function MemberEditorModal() {
  const form = useSchemaForm({
    schema: memberSchema,
    onSubmit: async (values) => {
      await saveMember(values);
    },
  });

  const modal = useModal<{ id: string; name: string; role: "Admin" | "Editor" | "Viewer" }>({
    beforeOpen: (opts) => {
      if (opts?.data) {
        form.reset(opts.data);
      } else {
        form.reset();
      }
    },
    afterClose: () => {
      form.reset();
    },
  });

  return (
    <ProModal
      {...modal.modalProps}
      destroyOnClose
      onConfirm={async (close) => {
        if (await form.submit()) {
          close();
        }
      }}
    >
      <SchemaFormRenderer form={form} hideFooter />
    </ProModal>
  );
}`;

export function UseModalDoc() {
  const { locale, t } = useDocsI18n();
  const isZh = locale === "zh";

  return (
    <>
      <h1>{t("hooks.modal.title")}</h1>
      <p>{t("hooks.modal.lead")}</p>
      <DocsLinkList
        label={t("common.relatedComponents")}
        items={[
          { label: "CMS/ProModal", path: "/docs/cms-promodal--docs" },
          { label: "CMS/SchemaForm", path: "/docs/cms-schemaform--docs" },
          { label: "Hooks/useSchemaForm", path: "/docs/hooks-useschemaform--docs" },
          { label: "UI/Dialog", path: "/docs/ui-dialog--docs" },
          { label: "UI/Sheet", path: "/docs/ui-sheet--docs" },
        ]}
      />

      <h2>{t("hooks.modal.optionsTitle")}</h2>
      <table>
        <thead>
          <tr>
            <th>{t("common.option")}</th>
            <th>{t("common.type")}</th>
            <th>{t("common.default")}</th>
            <th>{t("common.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>defaultTitle</code>
            </td>
            <td>
              <code>React.ReactNode</code>
            </td>
            <td>
              <code>""</code>
            </td>
            <td>{t("hooks.modal.opt.defaultTitle")}</td>
          </tr>
          <tr>
            <td>
              <code>defaultDescription</code>
            </td>
            <td>
              <code>React.ReactNode</code>
            </td>
            <td>
              <code>undefined</code>
            </td>
            <td>{t("hooks.modal.opt.defaultDescription")}</td>
          </tr>
          <tr>
            <td>
              <code>defaultData</code>
            </td>
            <td>
              <code>TData</code>
            </td>
            <td>
              <code>undefined</code>
            </td>
            <td>{t("hooks.modal.opt.defaultData")}</td>
          </tr>
          <tr>
            <td>
              <code>beforeOpen</code>
            </td>
            <td>
              <code>{"(options?: ModalOpenOptions<TData>) => void | Promise<void>"}</code>
            </td>
            <td>
              <code>undefined</code>
            </td>
            <td>{t("hooks.modal.opt.beforeOpen")}</td>
          </tr>
          <tr>
            <td>
              <code>afterOpen</code>
            </td>
            <td>
              <code>{"(data: TData | undefined) => void"}</code>
            </td>
            <td>
              <code>undefined</code>
            </td>
            <td>{t("hooks.modal.opt.afterOpen")}</td>
          </tr>
          <tr>
            <td>
              <code>afterClose</code>
            </td>
            <td>
              <code>{"() => void"}</code>
            </td>
            <td>
              <code>undefined</code>
            </td>
            <td>{t("hooks.modal.opt.afterClose")}</td>
          </tr>
        </tbody>
      </table>

      <h2>{t("hooks.modal.returnTitle")}</h2>
      <table>
        <thead>
          <tr>
            <th>{t("common.property")}</th>
            <th>{t("common.type")}</th>
            <th>{t("common.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>open</code> / <code>title</code> / <code>description</code> / <code>data</code>
            </td>
            <td>
              <code>boolean</code> / <code>React.ReactNode</code> / <code>TData | undefined</code>
            </td>
            <td>{t("hooks.modal.ret.open")}</td>
          </tr>
          <tr>
            <td>
              <code>openModal</code>
            </td>
            <td>
              <code>{"(options?: ModalOpenOptions<TData>) => Promise<void>"}</code>
            </td>
            <td>{t("hooks.modal.ret.openModal")}</td>
          </tr>
          <tr>
            <td>
              <code>close</code>
            </td>
            <td>
              <code>{"() => void"}</code>
            </td>
            <td>{t("hooks.modal.ret.close")}</td>
          </tr>
          <tr>
            <td>
              <code>setData</code> / <code>setTitle</code> / <code>setDescription</code>
            </td>
            <td>
              <code>React.Dispatch</code>
            </td>
            <td>{t("hooks.modal.ret.setData")}</td>
          </tr>
          <tr>
            <td>
              <code>modalProps</code>
            </td>
            <td>
              <code>{"ModalBindProps<TData>"}</code>
            </td>
            <td>{t("hooks.modal.ret.modalProps")}</td>
          </tr>
        </tbody>
      </table>

      <h2>{t("hooks.modal.whyPureTitle")}</h2>
      <ul>
        <li>{t("hooks.modal.whyPureStep1")}</li>
        <li>{t("hooks.modal.whyPureStep2")}</li>
        <li>{t("hooks.modal.whyPureStep3")}</li>
      </ul>
      <Source language="tsx" code={USE_MODAL_EXAMPLE} />

      <h2>{t("hooks.modal.confirmTitle")}</h2>
      <p>{t("hooks.modal.confirmDesc")}</p>
      <table>
        <thead>
          <tr>
            <th>{t("common.property")}</th>
            <th>{t("common.type")}</th>
            <th>{t("common.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>open</code>
            </td>
            <td>
              <code>boolean</code>
            </td>
            <td>{isZh ? "确认框当前显隐状态" : "Current AlertDialog visibility"}</td>
          </tr>
          <tr>
            <td>
              <code>confirm</code>
            </td>
            <td>
              <code>{"(options: ConfirmOpenOptions) => void"}</code>
            </td>
            <td>
              {isZh
                ? "打开确认框，支持 variant='destructive' 与异步 onConfirm"
                : "Opens ConfirmDialog with variant and async onConfirm"}
            </td>
          </tr>
          <tr>
            <td>
              <code>confirmProps</code>
            </td>
            <td>
              <code>ConfirmDialogProps</code>
            </td>
            <td>
              {isZh
                ? "展开绑定到 ConfirmDialog"
                : "Spread onto <ConfirmDialog {...confirmProps} />"}
            </td>
          </tr>
        </tbody>
      </table>
    </>
  );
}

const USE_SCHEMA_FORM_EXAMPLE = `const profileSchema = z.object({
  email: z.string().email().meta(fieldMeta({ label: "Email", clearable: true })),
  role: z.enum(["owner", "editor", "viewer"]).default("editor"),
});

const form = useSchemaForm({
  schema: profileSchema,
  validatorTrigger: "onBlur",
  reValidateTrigger: "onChange",
  validateDebounce: 150,
  fieldsUI: {
    role: { label: "Workspace Role", order: 1, validatorTrigger: "onChange" },
  },
  onSubmit: async (values) => {
    await updateProfile(values);
  },
});

return <SchemaFormRenderer form={form} card submitText="Save" />;`;

export function UseSchemaFormDoc() {
  const { locale, t } = useDocsI18n();
  const isZh = locale === "zh";

  return (
    <>
      <h1>{t("hooks.form.title")}</h1>
      <p>{t("hooks.form.lead")}</p>
      <DocsLinkList
        label={t("common.relatedComponents")}
        items={[
          { label: "CMS/SchemaForm", path: "/docs/cms-schemaform--docs" },
          { label: "CMS/ProModal", path: "/docs/cms-promodal--docs" },
          { label: "Hooks/useModal & useConfirm", path: "/docs/hooks-usemodal-useconfirm--docs" },
          { label: "CMS/TreeSelect", path: "/docs/cms-treeselect--docs" },
          { label: "CMS/FileUpload", path: "/docs/cms-fileupload--docs" },
        ]}
      />

      <h2>{t("hooks.form.mergeTitle")}</h2>
      <ul>
        <li>{t("hooks.form.merge1")}</li>
        <li>{t("hooks.form.merge2")}</li>
        <li>{t("hooks.form.merge3")}</li>
      </ul>

      <h2>{t("hooks.form.triggersTitle")}</h2>
      <p>{t("hooks.form.triggersDesc")}</p>

      <h2>{t("hooks.form.widgetsTitle")}</h2>
      <p>{t("hooks.form.widgetsDesc")}</p>
      <ul>
        <li>{t("hooks.form.widgetsLayer1")}</li>
        <li>{t("hooks.form.widgetsLayer2")}</li>
        <li>{t("hooks.form.widgetsLayer3")}</li>
      </ul>
      <Source
        language="tsx"
        code={`import { defineWidget, SchemaForm, SchemaFormProvider, fieldMeta } from "@/components/cms/schema-form";

const ColorSwatches = defineWidget<string, { presets?: string[] }>({
  labelMode: "group",
  render: ({ id, labelId, value, onChange, widgetProps }) => (
    <div id={id} role="group" aria-labelledby={labelId}>
      {(widgetProps?.presets ?? ["#2563eb", "#16a34a"]).map((hex) => (
        <button key={hex} type="button" aria-pressed={value === hex} onClick={() => onChange(hex)}>
          {hex}
        </button>
      ))}
    </div>
  ),
});

<SchemaFormProvider config={{ widgets: { colorSwatches: ColorSwatches } }}>
  <SchemaForm schema={schema} onSubmit={save} />
</SchemaFormProvider>;`}
      />

      <h2>{t("hooks.form.optionsTitle")}</h2>
      <table>
        <thead>
          <tr>
            <th>{t("common.option")}</th>
            <th>{t("common.type")}</th>
            <th>{t("common.default")}</th>
            <th>{t("common.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>schema</code>
            </td>
            <td>
              <code>TSchema (z.ZodType)</code>
            </td>
            <td>{t("common.required")}</td>
            <td>{isZh ? "唯一真值源 Zod v4 Schema" : "Single-source-of-truth Zod v4 schema"}</td>
          </tr>
          <tr>
            <td>
              <code>fieldsUI</code>
            </td>
            <td>
              <code>{"FieldsUI<TValues>"}</code>
            </td>
            <td>
              <code>undefined</code>
            </td>
            <td>
              {isZh
                ? "稀疏字段覆盖对象（支持覆盖 .meta() 全部配置项）"
                : "Sparse field UI & behavior overrides with inferred TValues"}
            </td>
          </tr>
          <tr>
            <td>
              <code>validatorTrigger</code>
            </td>
            <td>
              <code>{'"onChange" | "onBlur" | "onSubmit" | Array'}</code>
            </td>
            <td>
              <code>"onSubmit"</code>
            </td>
            <td>
              {isZh
                ? "首次校验触发时机，可在 fieldsUI 或 .meta() 中按字段覆盖"
                : "Primary validation trigger; overridable per field"}
            </td>
          </tr>
          <tr>
            <td>
              <code>reValidateTrigger</code>
            </td>
            <td>
              <code>{'"onChange" | "onBlur" | "onSubmit"'}</code>
            </td>
            <td>
              <code>"onChange"</code>
            </td>
            <td>
              {isZh
                ? "字段已报错后的二次复检时机（推荐默认早消错）"
                : "Re-validation timing after a field already has an error"}
            </td>
          </tr>
          <tr>
            <td>
              <code>validateDebounce</code>
            </td>
            <td>
              <code>number</code>
            </td>
            <td>
              <code>0</code>
            </td>
            <td>
              {isZh
                ? "输入防抖校验毫秒数，可在字段级单独设置"
                : "Debounce delay in ms for change validations (overridable per field)"}
            </td>
          </tr>
          <tr>
            <td>
              <code>preserveHiddenValues</code>
            </td>
            <td>
              <code>boolean</code>
            </td>
            <td>
              <code>false</code>
            </td>
            <td>
              {isZh
                ? "提交时是否保留隐藏字段值（默认剔除且跳过校验）"
                : "Retains hidden field values in submit payload when true"}
            </td>
          </tr>
        </tbody>
      </table>

      <h2>{t("hooks.form.returnTitle")}</h2>
      <table>
        <thead>
          <tr>
            <th>{t("common.property")}</th>
            <th>{t("common.signature")}</th>
            <th>{t("common.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>values</code> / <code>errors</code> / <code>formError</code> /{" "}
              <code>isSubmitting</code>
            </td>
            <td>
              <code>TValues</code> / <code>{"Record<string, string>"}</code> /{" "}
              <code>string | undefined</code>
            </td>
            <td>
              {isZh
                ? "表单值、字段错误、跨字段横幅错误及提交中状态"
                : "Form values, field errors, top banner error, submitting state"}
            </td>
          </tr>
          <tr>
            <td>
              <code>submit</code> / <code>validate</code> / <code>validateField</code>
            </td>
            <td>
              <code>{"() => Promise<boolean>"}</code>
            </td>
            <td>
              {isZh
                ? "执行标准化、全量校验或单字段校验"
                : "Runs normalization and full/single-field validation"}
            </td>
          </tr>
          <tr>
            <td>
              <code>reset</code> / <code>setFieldValue</code> / <code>setValues</code>
            </td>
            <td>
              <code>{"(nextValues?: Partial<TValues>) => void"}</code>
            </td>
            <td>
              {isZh
                ? "重置/回显表单状态（保留 keepDefaultValues，适合弹窗编辑回显）"
                : "Resets or hydrates form values cleanly without clobbering untouched edit buffers"}
            </td>
          </tr>
          <tr>
            <td>
              <code>setFieldError</code> / <code>setErrors</code> / <code>setFormError</code> /{" "}
              <code>clearErrors</code>
            </td>
            <td>
              <code>{"(name, message?) => void"}</code>
            </td>
            <td>
              {isZh
                ? "注入服务端或异步自定义校验错误"
                : "Sets/clears server-side or imperative errors"}
            </td>
          </tr>
        </tbody>
      </table>
      <Source language="tsx" code={USE_SCHEMA_FORM_EXAMPLE} />
    </>
  );
}

const USE_PRO_TABLE_EXAMPLE = `const query = useProTableQuery({
  queryKey: ["articles"],
  queryFn: async (params) => fetchArticlesApi(params),
});

return <ProTable columns={columns} {...query.tableProps} search={{ ...query.search }} />;`;

export function UseProTableQueryDoc() {
  const { locale, t } = useDocsI18n();
  const isZh = locale === "zh";

  return (
    <>
      <h1>{t("hooks.table.title")}</h1>
      <p>{t("hooks.table.lead")}</p>
      <DocsLinkList
        label={t("common.relatedComponents")}
        items={[
          { label: "CMS/ProTable", path: "/docs/cms-protable--docs" },
          { label: "CMS/SearchForm", path: "/docs/cms-searchform--docs" },
          { label: "CMS/RowActionBar", path: "/docs/cms-rowactionbar--docs" },
          { label: "Hooks/useRowActionBar", path: "/docs/hooks-userowactionbar--docs" },
        ]}
      />

      <h2>{t("hooks.table.queryTitle")}</h2>
      <p>{t("hooks.table.queryDesc")}</p>
      <table>
        <thead>
          <tr>
            <th>{t("common.option")}</th>
            <th>{t("common.type")}</th>
            <th>{t("common.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>queryKey</code> / <code>queryFn</code>
            </td>
            <td>
              <code>QueryKeyLike</code> /{" "}
              <code>{"(params) => Promise<ProTableQueryResult<TItem>>"}</code>
            </td>
            <td>{isZh ? "查询标识与异步取数函数" : "Cache key array and async data fetcher"}</td>
          </tr>
          <tr>
            <td>
              <code>useQuery</code>
            </td>
            <td>
              <code>{"UseQueryLike<...>"}</code>
            </td>
            <td>
              {isZh
                ? "可选注入 TanStack Query 的 useQuery（未传则内置请求器）"
                : "Optional TanStack Query DI adapter"}
            </td>
          </tr>
          <tr>
            <td>
              <code>paramsTransform</code> / <code>resultTransform</code>
            </td>
            <td>
              <code>Function</code>
            </td>
            <td>
              {isZh ? "请求参数与响应格式转换器" : "Request parameter and API response mappers"}
            </td>
          </tr>
          <tr>
            <td>
              <code>tableProps</code> / <code>search</code>
            </td>
            <td>
              <code>Object</code>
            </td>
            <td>
              {isZh
                ? "直接展开透传给 ProTable 与 SearchForm"
                : "Ready-to-spread bundles for ProTable and search"}
            </td>
          </tr>
        </tbody>
      </table>
      <Source language="tsx" code={USE_PRO_TABLE_EXAMPLE} />

      <h2>{t("hooks.table.settingsTitle")}</h2>
      <p>{t("hooks.table.settingsDesc")}</p>
      <table>
        <thead>
          <tr>
            <th>{t("common.option")}</th>
            <th>{t("common.type")}</th>
            <th>{t("common.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>availableColumnIds</code>
            </td>
            <td>
              <code>{"ReadonlyArray<string>"}</code>
            </td>
            <td>
              {isZh
                ? "当前有效列 ID 列表，用于过滤过期缓存"
                : "Current column IDs used to prune stale saved config"}
            </td>
          </tr>
          <tr>
            <td>
              <code>columnSettingKey</code> / <code>store</code>
            </td>
            <td>
              <code>string | QueryKeyLike</code> / <code>ProTableColumnSettingStoreLike</code>
            </td>
            <td>
              {isZh
                ? "持久化命名空间与存储适配器（默认 LocalStorageColumnSettingStore）"
                : "Storage key & adapter (defaults to LocalStorageColumnSettingStore)"}
            </td>
          </tr>
          <tr>
            <td>
              <code>controlledSettings</code> / <code>onControlledChange</code>
            </td>
            <td>
              <code>{"Partial<ProTableColumnSettingsState> | null"}</code>
            </td>
            <td>
              {isZh
                ? "完全受控列设置模式（传 null 时标记 isReady=false）"
                : "Controlled column settings integration"}
            </td>
          </tr>
        </tbody>
      </table>
    </>
  );
}

export function UseRowActionBarDoc() {
  const { locale, t } = useDocsI18n();
  const isZh = locale === "zh";

  return (
    <>
      <h1>{t("hooks.action.title")}</h1>
      <p>{t("hooks.action.lead")}</p>
      <DocsLinkList
        label={t("common.relatedComponents")}
        items={[
          { label: "CMS/RowActionBar", path: "/docs/cms-rowactionbar--docs" },
          { label: "CMS/ProTable", path: "/docs/cms-protable--docs" },
        ]}
      />

      <h2>{t("hooks.action.optionsTitle")}</h2>
      <table>
        <thead>
          <tr>
            <th>{t("common.option")}</th>
            <th>{t("common.type")}</th>
            <th>{t("common.default")}</th>
            <th>{t("common.description")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>items</code>
            </td>
            <td>
              <code>{"ReadonlyArray<RowActionItem<TContext>>"}</code>
            </td>
            <td>{t("common.required")}</td>
            <td>
              {isZh
                ? "操作项定义（含 weight、disabled、danger）"
                : "Action definitions (weight, disabled, danger)"}
            </td>
          </tr>
          <tr>
            <td>
              <code>overflowStrategy</code>
            </td>
            <td>
              <code>"width" | "count"</code>
            </td>
            <td>
              <code>"width"</code>
            </td>
            <td>
              {isZh
                ? "按容器实测宽度自适应折叠或按固定数量折叠"
                : "ResizeObserver width fitting or fixed inline count cap"}
            </td>
          </tr>
          <tr>
            <td>
              <code>showCount</code> / <code>minVisible</code>
            </td>
            <td>
              <code>number</code>
            </td>
            <td>
              <code>3</code> / <code>1</code>
            </td>
            <td>
              {isZh
                ? "固定数量上限与最少保留可见数"
                : "Max inline items in count mode & minimum retained items"}
            </td>
          </tr>
          <tr>
            <td>
              <code>pinnedKeys</code> / <code>overflowKeys</code>
            </td>
            <td>
              <code>{"ReadonlyArray<string>"}</code>
            </td>
            <td>
              <code>undefined</code>
            </td>
            <td>
              {isZh
                ? "强制常驻行内或强制收入更多菜单的 key"
                : "Keys forced inline or forced into overflow dropdown"}
            </td>
          </tr>
        </tbody>
      </table>

      <h2>{t("hooks.action.returnTitle")}</h2>
      <p>
        <code>
          {"{ rootRef, measureRef, sortedItems, visibleItems, overflowItems, showOverflow }"}
        </code>
      </p>
    </>
  );
}

const USE_MOBILE_EXAMPLE = `import { useIsMobile } from "@/hooks/use-mobile";

function ResponsiveToolbar() {
  const isMobile = useIsMobile();
  return isMobile ? <CompactMenu /> : <FullToolbar />;
}`;

export function UtilitiesHooksDoc() {
  const { t } = useDocsI18n();

  return (
    <>
      <h1>{t("hooks.utils.title")}</h1>
      <p>{t("hooks.utils.lead")}</p>
      <DocsLinkList
        label={t("common.relatedComponents")}
        items={[
          { label: "UI/Sidebar", path: "/docs/ui-sidebar--docs" },
          { label: "AI/CodeBlock", path: "/docs/ai-codeblock--docs" },
          { label: "UI/Combobox", path: "/docs/ui-combobox--docs" },
        ]}
      />

      <h2>
        <code>useIsMobile()</code>
      </h2>
      <p>
        <code>@/hooks/use-mobile</code> · {t("hooks.utils.mobileDesc")}
      </p>
      <Source language="tsx" code={USE_MOBILE_EXAMPLE} />

      <h2>
        <code>useHighlightedCode(value, language)</code>
      </h2>
      <p>
        <code>@/hooks/use-highlighted-code</code> · {t("hooks.utils.codeDesc")}
      </p>

      <h2>
        <code>useComboboxAnchor()</code>
      </h2>
      <p>
        <code>@/components/ui/combobox</code> · {t("hooks.utils.comboboxDesc")}
      </p>
    </>
  );
}
