import type { DocsLinkItem, DocsMessageKey } from "./docs-i18n";

export interface ComponentDocMeta {
  registrySlug: string;
  subtitleKey: DocsMessageKey;
  descKey: DocsMessageKey;
  related?: ReadonlyArray<DocsLinkItem>;
}

const COMPONENT_DOCS_META = {
  // UI (62)
  "UI/Accordion": {
    registrySlug: "accordion",
    subtitleKey: "comp.accordion.subtitle",
    descKey: "comp.accordion.desc",
    related: [{ label: "UI/Collapsible", path: "/docs/ui-collapsible--docs" }],
  },
  "UI/Alert": {
    registrySlug: "alert",
    subtitleKey: "comp.alert.subtitle",
    descKey: "comp.alert.desc",
    related: [{ label: "UI/Toast", path: "/docs/ui-toast--docs" }],
  },
  "UI/AlertDialog": {
    registrySlug: "alert-dialog",
    subtitleKey: "comp.alert-dialog.subtitle",
    descKey: "comp.alert-dialog.desc",
    related: [
      { label: "UI/Dialog", path: "/docs/ui-dialog--docs" },
      { label: "Hooks/useModal & useConfirm", path: "/docs/hooks-usemodal-useconfirm--docs" },
    ],
  },
  "UI/AspectRatio": {
    registrySlug: "aspect-ratio",
    subtitleKey: "comp.aspect-ratio.subtitle",
    descKey: "comp.aspect-ratio.desc",
  },
  "UI/Avatar": {
    registrySlug: "avatar",
    subtitleKey: "comp.avatar.subtitle",
    descKey: "comp.avatar.desc",
  },
  "UI/Badge": {
    registrySlug: "badge",
    subtitleKey: "comp.badge.subtitle",
    descKey: "comp.badge.desc",
    related: [{ label: "UI/Tag", path: "/docs/ui-tag--docs" }],
  },
  "UI/Breadcrumb": {
    registrySlug: "breadcrumb",
    subtitleKey: "comp.breadcrumb.subtitle",
    descKey: "comp.breadcrumb.desc",
  },
  "UI/Button": {
    registrySlug: "button",
    subtitleKey: "comp.button.subtitle",
    descKey: "comp.button.desc",
    related: [
      { label: "UI/ButtonGroup", path: "/docs/ui-buttongroup--docs" },
      { label: "UI/Input", path: "/docs/ui-input--docs" },
      { label: "UI/Combobox", path: "/docs/ui-combobox--docs" },
      { label: "CMS/TreeSelect", path: "/docs/cms-treeselect--docs" },
    ],
  },
  "UI/ButtonGroup": {
    registrySlug: "button-group",
    subtitleKey: "comp.button-group.subtitle",
    descKey: "comp.button-group.desc",
    related: [{ label: "UI/Button", path: "/docs/ui-button--docs" }],
  },
  "UI/Calendar": {
    registrySlug: "calendar",
    subtitleKey: "comp.calendar.subtitle",
    descKey: "comp.calendar.desc",
    related: [
      { label: "UI/DatePicker", path: "/docs/ui-datepicker--docs" },
      { label: "UI/DateTimePicker", path: "/docs/ui-datetimepicker--docs" },
    ],
  },
  "UI/Card": {
    registrySlug: "card",
    subtitleKey: "comp.card.subtitle",
    descKey: "comp.card.desc",
  },
  "UI/Carousel": {
    registrySlug: "carousel",
    subtitleKey: "comp.carousel.subtitle",
    descKey: "comp.carousel.desc",
  },
  "UI/Chart": {
    registrySlug: "chart",
    subtitleKey: "comp.chart.subtitle",
    descKey: "comp.chart.desc",
  },
  "UI/Checkbox": {
    registrySlug: "checkbox",
    subtitleKey: "comp.checkbox.subtitle",
    descKey: "comp.checkbox.desc",
    related: [
      { label: "UI/CheckboxGroup", path: "/docs/ui-checkboxgroup--docs" },
      { label: "UI/Field", path: "/docs/ui-field--docs" },
    ],
  },
  "UI/CheckboxGroup": {
    registrySlug: "checkbox-group",
    subtitleKey: "comp.checkbox-group.subtitle",
    descKey: "comp.checkbox-group.desc",
    related: [
      { label: "UI/Checkbox", path: "/docs/ui-checkbox--docs" },
      { label: "UI/RadioGroup", path: "/docs/ui-radiogroup--docs" },
      { label: "CMS/SchemaForm", path: "/docs/cms-schemaform--docs" },
    ],
  },
  "UI/Collapsible": {
    registrySlug: "collapsible",
    subtitleKey: "comp.collapsible.subtitle",
    descKey: "comp.collapsible.desc",
    related: [{ label: "UI/Accordion", path: "/docs/ui-accordion--docs" }],
  },
  "UI/Combobox": {
    registrySlug: "combobox",
    subtitleKey: "comp.combobox.subtitle",
    descKey: "comp.combobox.desc",
    related: [
      { label: "UI/Tag", path: "/docs/ui-tag--docs" },
      { label: "UI/Button", path: "/docs/ui-button--docs" },
      { label: "Hooks/Utilities", path: "/docs/hooks-utilities--docs" },
      { label: "CMS/SchemaForm", path: "/docs/cms-schemaform--docs" },
    ],
  },
  "UI/Command": {
    registrySlug: "command",
    subtitleKey: "comp.command.subtitle",
    descKey: "comp.command.desc",
    related: [{ label: "UI/Dialog", path: "/docs/ui-dialog--docs" }],
  },
  "UI/ContextMenu": {
    registrySlug: "context-menu",
    subtitleKey: "comp.context-menu.subtitle",
    descKey: "comp.context-menu.desc",
    related: [{ label: "UI/DropdownMenu", path: "/docs/ui-dropdownmenu--docs" }],
  },
  "UI/DataTable": {
    registrySlug: "data-table",
    subtitleKey: "comp.data-table.subtitle",
    descKey: "comp.data-table.desc",
    related: [
      { label: "UI/Table", path: "/docs/ui-table--docs" },
      { label: "CMS/ProTable", path: "/docs/cms-protable--docs" },
    ],
  },
  "UI/DatePicker": {
    registrySlug: "date-picker",
    subtitleKey: "comp.date-picker.subtitle",
    descKey: "comp.date-picker.desc",
    related: [
      { label: "UI/Calendar", path: "/docs/ui-calendar--docs" },
      { label: "UI/DateTimePicker", path: "/docs/ui-datetimepicker--docs" },
      { label: "UI/Button", path: "/docs/ui-button--docs" },
    ],
  },
  "UI/DateTimePicker": {
    registrySlug: "date-time-picker",
    subtitleKey: "comp.date-time-picker.subtitle",
    descKey: "comp.date-time-picker.desc",
    related: [
      { label: "UI/Calendar", path: "/docs/ui-calendar--docs" },
      { label: "UI/DatePicker", path: "/docs/ui-datepicker--docs" },
      { label: "UI/ScrollArea", path: "/docs/ui-scrollarea--docs" },
    ],
  },
  "UI/Dialog": {
    registrySlug: "dialog",
    subtitleKey: "comp.dialog.subtitle",
    descKey: "comp.dialog.desc",
    related: [
      { label: "UI/Sheet", path: "/docs/ui-sheet--docs" },
      { label: "CMS/ProModal", path: "/docs/cms-promodal--docs" },
    ],
  },
  "UI/Direction": {
    registrySlug: "direction",
    subtitleKey: "comp.direction.subtitle",
    descKey: "comp.direction.desc",
  },
  "UI/Drawer": {
    registrySlug: "drawer",
    subtitleKey: "comp.drawer.subtitle",
    descKey: "comp.drawer.desc",
    related: [{ label: "UI/Sheet", path: "/docs/ui-sheet--docs" }],
  },
  "UI/DropdownMenu": {
    registrySlug: "dropdown-menu",
    subtitleKey: "comp.dropdown-menu.subtitle",
    descKey: "comp.dropdown-menu.desc",
    related: [{ label: "CMS/RowActionBar", path: "/docs/cms-rowactionbar--docs" }],
  },
  "UI/Empty": {
    registrySlug: "empty",
    subtitleKey: "comp.empty.subtitle",
    descKey: "comp.empty.desc",
  },
  "UI/Field": {
    registrySlug: "field",
    subtitleKey: "comp.field.subtitle",
    descKey: "comp.field.desc",
    related: [
      { label: "CMS/SchemaForm", path: "/docs/cms-schemaform--docs" },
      { label: "CMS/SearchForm", path: "/docs/cms-searchform--docs" },
    ],
  },
  "UI/HoverCard": {
    registrySlug: "hover-card",
    subtitleKey: "comp.hover-card.subtitle",
    descKey: "comp.hover-card.desc",
  },
  "UI/Input": {
    registrySlug: "input",
    subtitleKey: "comp.input.subtitle",
    descKey: "comp.input.desc",
    related: [
      { label: "UI/Button", path: "/docs/ui-button--docs" },
      { label: "UI/InputGroup", path: "/docs/ui-inputgroup--docs" },
    ],
  },
  "UI/InputGroup": {
    registrySlug: "input-group",
    subtitleKey: "comp.input-group.subtitle",
    descKey: "comp.input-group.desc",
    related: [{ label: "UI/Input", path: "/docs/ui-input--docs" }],
  },
  "UI/InputOTP": {
    registrySlug: "input-otp",
    subtitleKey: "comp.input-otp.subtitle",
    descKey: "comp.input-otp.desc",
  },
  "UI/Item": {
    registrySlug: "item",
    subtitleKey: "comp.item.subtitle",
    descKey: "comp.item.desc",
  },
  "UI/Kbd": {
    registrySlug: "kbd",
    subtitleKey: "comp.kbd.subtitle",
    descKey: "comp.kbd.desc",
  },
  "UI/Label": {
    registrySlug: "label",
    subtitleKey: "comp.label.subtitle",
    descKey: "comp.label.desc",
    related: [{ label: "UI/Field", path: "/docs/ui-field--docs" }],
  },
  "UI/Menubar": {
    registrySlug: "menubar",
    subtitleKey: "comp.menubar.subtitle",
    descKey: "comp.menubar.desc",
  },
  "UI/NativeSelect": {
    registrySlug: "native-select",
    subtitleKey: "comp.native-select.subtitle",
    descKey: "comp.native-select.desc",
    related: [
      { label: "UI/Select", path: "/docs/ui-select--docs" },
      { label: "UI/Button", path: "/docs/ui-button--docs" },
    ],
  },
  "UI/NavigationMenu": {
    registrySlug: "navigation-menu",
    subtitleKey: "comp.navigation-menu.subtitle",
    descKey: "comp.navigation-menu.desc",
  },
  "UI/Pagination": {
    registrySlug: "pagination",
    subtitleKey: "comp.pagination.subtitle",
    descKey: "comp.pagination.desc",
    related: [{ label: "CMS/ProTable", path: "/docs/cms-protable--docs" }],
  },
  "UI/Popover": {
    registrySlug: "popover",
    subtitleKey: "comp.popover.subtitle",
    descKey: "comp.popover.desc",
    related: [{ label: "CMS/TreeSelect", path: "/docs/cms-treeselect--docs" }],
  },
  "UI/Progress": {
    registrySlug: "progress",
    subtitleKey: "comp.progress.subtitle",
    descKey: "comp.progress.desc",
  },
  "UI/RadioGroup": {
    registrySlug: "radio-group",
    subtitleKey: "comp.radio-group.subtitle",
    descKey: "comp.radio-group.desc",
  },
  "UI/Resizable": {
    registrySlug: "resizable",
    subtitleKey: "comp.resizable.subtitle",
    descKey: "comp.resizable.desc",
  },
  "UI/ScrollArea": {
    registrySlug: "scroll-area",
    subtitleKey: "comp.scroll-area.subtitle",
    descKey: "comp.scroll-area.desc",
  },
  "UI/Select": {
    registrySlug: "select",
    subtitleKey: "comp.select.subtitle",
    descKey: "comp.select.desc",
    related: [
      { label: "UI/Combobox", path: "/docs/ui-combobox--docs" },
      { label: "UI/NativeSelect", path: "/docs/ui-nativeselect--docs" },
      { label: "UI/Button", path: "/docs/ui-button--docs" },
    ],
  },
  "UI/Separator": {
    registrySlug: "separator",
    subtitleKey: "comp.separator.subtitle",
    descKey: "comp.separator.desc",
  },
  "UI/Sheet": {
    registrySlug: "sheet",
    subtitleKey: "comp.sheet.subtitle",
    descKey: "comp.sheet.desc",
    related: [
      { label: "UI/Dialog", path: "/docs/ui-dialog--docs" },
      { label: "CMS/ProModal", path: "/docs/cms-promodal--docs" },
    ],
  },
  "UI/Sidebar": {
    registrySlug: "sidebar",
    subtitleKey: "comp.sidebar.subtitle",
    descKey: "comp.sidebar.desc",
    related: [
      { label: "UI/Sheet", path: "/docs/ui-sheet--docs" },
      { label: "Hooks/Utilities", path: "/docs/hooks-utilities--docs" },
    ],
  },
  "UI/Skeleton": {
    registrySlug: "skeleton",
    subtitleKey: "comp.skeleton.subtitle",
    descKey: "comp.skeleton.desc",
  },
  "UI/Slider": {
    registrySlug: "slider",
    subtitleKey: "comp.slider.subtitle",
    descKey: "comp.slider.desc",
  },
  "UI/Spinner": {
    registrySlug: "spinner",
    subtitleKey: "comp.spinner.subtitle",
    descKey: "comp.spinner.desc",
  },
  "UI/Switch": {
    registrySlug: "switch",
    subtitleKey: "comp.switch.subtitle",
    descKey: "comp.switch.desc",
  },
  "UI/Table": {
    registrySlug: "table",
    subtitleKey: "comp.table.subtitle",
    descKey: "comp.table.desc",
    related: [
      { label: "UI/DataTable", path: "/docs/ui-datatable--docs" },
      { label: "CMS/ProTable", path: "/docs/cms-protable--docs" },
    ],
  },
  "UI/Tabs": {
    registrySlug: "tabs",
    subtitleKey: "comp.tabs.subtitle",
    descKey: "comp.tabs.desc",
  },
  "UI/Tag": {
    registrySlug: "tag",
    subtitleKey: "comp.tag.subtitle",
    descKey: "comp.tag.desc",
    related: [
      { label: "UI/Combobox", path: "/docs/ui-combobox--docs" },
      { label: "CMS/TreeSelect", path: "/docs/cms-treeselect--docs" },
    ],
  },
  "UI/Textarea": {
    registrySlug: "textarea",
    subtitleKey: "comp.textarea.subtitle",
    descKey: "comp.textarea.desc",
  },
  "UI/Toast": {
    registrySlug: "toast",
    subtitleKey: "comp.toast.subtitle",
    descKey: "comp.toast.desc",
    related: [{ label: "UI/Alert", path: "/docs/ui-alert--docs" }],
  },
  "UI/Toggle": {
    registrySlug: "toggle",
    subtitleKey: "comp.toggle.subtitle",
    descKey: "comp.toggle.desc",
    related: [{ label: "UI/ToggleGroup", path: "/docs/ui-togglegroup--docs" }],
  },
  "UI/ToggleGroup": {
    registrySlug: "toggle-group",
    subtitleKey: "comp.toggle-group.subtitle",
    descKey: "comp.toggle-group.desc",
    related: [{ label: "UI/Toggle", path: "/docs/ui-toggle--docs" }],
  },
  "UI/Tooltip": {
    registrySlug: "tooltip",
    subtitleKey: "comp.tooltip.subtitle",
    descKey: "comp.tooltip.desc",
  },
  "UI/Tree": {
    registrySlug: "tree",
    subtitleKey: "comp.tree.subtitle",
    descKey: "comp.tree.desc",
    related: [{ label: "CMS/TreeSelect", path: "/docs/cms-treeselect--docs" }],
  },
  "UI/Typography": {
    registrySlug: "typography",
    subtitleKey: "comp.typography.subtitle",
    descKey: "comp.typography.desc",
  },

  // AI (8)
  "AI/Attachment": {
    registrySlug: "attachment",
    subtitleKey: "comp.attachment.subtitle",
    descKey: "comp.attachment.desc",
    related: [{ label: "AI/Message", path: "/docs/ai-message--docs" }],
  },
  "AI/Bubble": {
    registrySlug: "bubble",
    subtitleKey: "comp.bubble.subtitle",
    descKey: "comp.bubble.desc",
    related: [
      { label: "AI/Message", path: "/docs/ai-message--docs" },
      { label: "AI/MessageScroller", path: "/docs/ai-messagescroller--docs" },
    ],
  },
  "AI/CodeBlock": {
    registrySlug: "code-block",
    subtitleKey: "comp.code-block.subtitle",
    descKey: "comp.code-block.desc",
    related: [{ label: "Hooks/Utilities", path: "/docs/hooks-utilities--docs" }],
  },
  "AI/Marker": {
    registrySlug: "marker",
    subtitleKey: "comp.marker.subtitle",
    descKey: "comp.marker.desc",
    related: [{ label: "AI/Message", path: "/docs/ai-message--docs" }],
  },
  "AI/Message": {
    registrySlug: "message",
    subtitleKey: "comp.message.subtitle",
    descKey: "comp.message.desc",
    related: [
      { label: "AI/Bubble", path: "/docs/ai-bubble--docs" },
      { label: "AI/Marker", path: "/docs/ai-marker--docs" },
      { label: "AI/MessageScroller", path: "/docs/ai-messagescroller--docs" },
    ],
  },
  "AI/MessageScroller": {
    registrySlug: "message-scroller",
    subtitleKey: "comp.message-scroller.subtitle",
    descKey: "comp.message-scroller.desc",
    related: [{ label: "AI/Bubble", path: "/docs/ai-bubble--docs" }],
  },
  "AI/PromptInput": {
    registrySlug: "prompt-input",
    subtitleKey: "comp.prompt-input.subtitle",
    descKey: "comp.prompt-input.desc",
    related: [
      { label: "AI/Attachment", path: "/docs/ai-attachment--docs" },
      { label: "UI/InputGroup", path: "/docs/ui-inputgroup--docs" },
      { label: "UI/Tag", path: "/docs/ui-tag--docs" },
    ],
  },
  "AI/Questionnaire": {
    registrySlug: "questionnaire",
    subtitleKey: "comp.questionnaire.subtitle",
    descKey: "comp.questionnaire.desc",
  },
  "AI/Trace": {
    registrySlug: "trace",
    subtitleKey: "comp.trace.subtitle",
    descKey: "comp.trace.desc",
    related: [{ label: "AI/CodeBlock", path: "/docs/ai-codeblock--docs" }],
  },

  // CMS (8)
  "CMS/FileUpload": {
    registrySlug: "file-upload",
    subtitleKey: "comp.file-upload.subtitle",
    descKey: "comp.file-upload.desc",
    related: [{ label: "CMS/SchemaForm", path: "/docs/cms-schemaform--docs" }],
  },
  "CMS/ProDescriptions": {
    registrySlug: "pro-descriptions",
    subtitleKey: "comp.pro-descriptions.subtitle",
    descKey: "comp.pro-descriptions.desc",
    related: [{ label: "CMS/ProTable", path: "/docs/cms-protable--docs" }],
  },
  "CMS/ProModal": {
    registrySlug: "pro-modal",
    subtitleKey: "comp.pro-modal.subtitle",
    descKey: "comp.pro-modal.desc",
    related: [
      { label: "Hooks/useModal & useConfirm", path: "/docs/hooks-usemodal-useconfirm--docs" },
      { label: "CMS/SchemaForm", path: "/docs/cms-schemaform--docs" },
      { label: "Hooks/useSchemaForm", path: "/docs/hooks-useschemaform--docs" },
    ],
  },
  "CMS/ProTable": {
    registrySlug: "pro-table",
    subtitleKey: "comp.pro-table.subtitle",
    descKey: "comp.pro-table.desc",
    related: [
      {
        label: "Hooks/useProTableQuery & useColumnSettings",
        path: "/docs/hooks-useprotablequery-usecolumnsettings--docs",
      },
      { label: "CMS/SearchForm", path: "/docs/cms-searchform--docs" },
      { label: "CMS/RowActionBar", path: "/docs/cms-rowactionbar--docs" },
      { label: "UI/Pagination", path: "/docs/ui-pagination--docs" },
    ],
  },
  "CMS/RowActionBar": {
    registrySlug: "row-action-bar",
    subtitleKey: "comp.row-action-bar.subtitle",
    descKey: "comp.row-action-bar.desc",
    related: [
      { label: "Hooks/useRowActionBar", path: "/docs/hooks-userowactionbar--docs" },
      { label: "CMS/ProTable", path: "/docs/cms-protable--docs" },
    ],
  },
  "CMS/SchemaForm": {
    registrySlug: "schema-form",
    subtitleKey: "comp.schema-form.subtitle",
    descKey: "comp.schema-form.desc",
    related: [
      { label: "Hooks/useSchemaForm", path: "/docs/hooks-useschemaform--docs" },
      { label: "CMS/ProModal", path: "/docs/cms-promodal--docs" },
      { label: "CMS/TreeSelect", path: "/docs/cms-treeselect--docs" },
      { label: "CMS/FileUpload", path: "/docs/cms-fileupload--docs" },
    ],
  },
  "CMS/SearchForm": {
    registrySlug: "search-form",
    subtitleKey: "comp.search-form.subtitle",
    descKey: "comp.search-form.desc",
    related: [
      { label: "CMS/ProTable", path: "/docs/cms-protable--docs" },
      { label: "UI/Field", path: "/docs/ui-field--docs" },
    ],
  },
  "CMS/TreeSelect": {
    registrySlug: "tree-select",
    subtitleKey: "comp.tree-select.subtitle",
    descKey: "comp.tree-select.desc",
    related: [
      { label: "UI/Tree", path: "/docs/ui-tree--docs" },
      { label: "UI/Tag", path: "/docs/ui-tag--docs" },
      { label: "UI/Button", path: "/docs/ui-button--docs" },
      { label: "CMS/SchemaForm", path: "/docs/cms-schemaform--docs" },
    ],
  },
} satisfies Record<string, ComponentDocMeta>;

const COMPONENT_DOCS_META_MAP: ReadonlyMap<string, ComponentDocMeta> = new Map(
  Object.entries(COMPONENT_DOCS_META),
);

export function getComponentDocMeta(title: string): ComponentDocMeta | undefined {
  return COMPONENT_DOCS_META_MAP.get(title);
}
