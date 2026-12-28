# Jolio Component Selection Matrix

Choose the surface and control that match context dependency, persistence intent, and data volume—not habit.

## 1. Overlays & Disclosures

| Need / Context Dependency                                                    | Use                                       | Avoid                                                            |
| :--------------------------------------------------------------------------- | :---------------------------------------- | :--------------------------------------------------------------- |
| Atomic create, import, connect, or short config (background list not needed) | `Dialog` or `ProModal(variant="dialog")`  | Defaulting every flow to a side `Sheet`                          |
| Irreversible destructive confirmation (delete, reset, unlink)                | `AlertDialog` or `useConfirm`             | Nagging users for reversible actions (run immediately + `toast`) |
| Inspect/edit records while keeping the underlying list visible               | `Sheet` or `ProModal(variant="sheet")`    | Standalone create flows or stacking over existing split panes    |
| Mobile-friendly swipe/snap bottom sheet                                      | `Drawer` (`swipeDirection`, `snapPoints`) | Narrow desktop side drawers on small viewports                   |
| Light non-blocking filters, pickers, or quick summaries                      | `Popover` / `HoverCard`                   | Scrolling forms or primary Save/Submit workflows                 |
| Optional advanced params or secondary row details                            | `Collapsible` / `Accordion`               | Deeply nested accordions (>2 levels)                             |

## 2. Selection & Form Controls

| Intent / Option Count                   | Use                                                | Note                                                                     |
| :-------------------------------------- | :------------------------------------------------- | :----------------------------------------------------------------------- |
| Immediate toggle (auto-saves on change) | `Switch`                                           | Do not mix with deferred inputs without clear persistence cues           |
| Deferred submit toggle or multi-select  | `Checkbox` / `CheckboxGroup`                       | Built-in `label` prop on `Checkbox`; `options` + `showCheckAll` on group |
| 2–4 compact mutually exclusive options  | `ToggleGroup` or `RadioGroup(optionType="button")` | Flat visibility beats hiding behind a dropdown                           |
| 5–8 options                             | `Select`                                           | Supports compound JSX or `options` / `loadOptions` shorthand             |
| >8 options or searchable pick           | `Combobox`                                         | Supports single/multiple tags and async loading                          |
| Hierarchical options                    | `TreeSelect`                                       | Keep flat lists on `Select` / `Combobox`                                 |
| Custom form layout                      | `Field` + controls                                 | Pair `data-invalid` on `Field` with `aria-invalid` on control            |
| Schema-driven admin form (Zod v4)       | `SchemaForm` + `useSchemaForm`                     | 17 built-in widgets with typed `widgetProps` passthrough                 |
| Collapsible table filter bar            | `SearchForm`                                       | Pairs cleanly with `ProTable`                                            |

## 3. Data Display & Indicators

| Data Shape / Goal                                                             | Use                             | Note                                                |
| :---------------------------------------------------------------------------- | :------------------------------ | :-------------------------------------------------- |
| Static semantic table                                                         | `Table`                         | Pure markup                                         |
| Client-side sort/filter/pagination/visibility                                 | `DataTable`                     | Built on `@tanstack/react-table`                    |
| Full admin CRUD table (query, toolbar, density, column settings, row actions) | `ProTable` + `useProTableQuery` | Avoid re-implementing CRUD glue around `Table`      |
| Read-only single-entity detail summary                                        | `ProDescriptions`               | Never use disabled inputs for read-only values      |
| Row action cluster with overflow menu                                         | `RowActionBar`                  | Handles primary inline actions + overflow dropdown  |
| Static status pill                                                            | `Badge`                         | Non-interactive label/count                         |
| Removable or filter chip                                                      | `Tag`                           | Optional hover/always remove button                 |
| Empty / loading states                                                        | `Empty`, `Skeleton`, `Spinner`  | Never build custom `animate-pulse` placeholder divs |

## 4. `Button` Variants

| Variant       | Use                                                                                                            |
| :------------ | :------------------------------------------------------------------------------------------------------------- |
| `default`     | Single unmistakable primary CTA per focus region                                                               |
| `outline`     | Bordered secondary action trigger (frosted glass + subtle perimeter sweep)                                     |
| `control`     | Quiet form-control surface matching `Input` (used by `Select`, `DatePicker`, `TreeSelect` triggers)            |
| `secondary`   | Supporting emphasis action                                                                                     |
| `ghost`       | Low-emphasis toolbar or inline button                                                                          |
| `destructive` | High-risk action (isolate away from primary CTA)                                                               |
| `link`        | Text link with animated underline                                                                              |
| `plain`       | Overlay close buttons and minimal icon-only triggers (suppresses hover tint when `data-animated-hover="true"`) |

Always use built-in `loading`, `loadingIcon`, `loadingText`, and `loadingPlacement` props for async buttons—they handle `disabled`, `aria-busy="true"`, and icon-only replacement automatically.

## 5. AI & Code Primitives

- Conversations: `MessageScroller` (owns streaming follow + jump-to-latest) → `Message` → `Bubble`.
- Reasoning / tool steps: `Trace` + `TraceLine` / `TraceCollapsible`.
- Attachments & system dividers: `Attachment`, `Marker`.
- Prompt composer (tags, files, IME-safe submit): `PromptInput` (`PromptInputHeader`, `PromptInputBody`, `PromptInputTextarea`, `PromptInputFooter`, `PromptInputTools`, `PromptInputTags`, `PromptInputTag`, `PromptInputAttachments`, `PromptInputFileTrigger`, `PromptInputSubmit`, `PromptInputDropOverlay`).
- Code blocks & structured prompts: `CodeBlock`, `Questionnaire`.

## 6. Registry Tiers (quick lookup)

Verify latest slugs and deps against `https://jolio.jsonlee12138.com/r/registry.json`.

- **UI (`@/components/ui/*`, 62 items)**: `accordion`, `alert`, `alert-dialog`, `aspect-ratio`, `avatar`, `badge`, `breadcrumb`, `button`, `button-group`, `calendar`, `card`, `carousel`, `chart`, `checkbox`, `checkbox-group`, `collapsible`, `combobox`, `command`, `context-menu`, `data-table`, `date-picker`, `date-time-picker`, `dialog`, `direction`, `drawer`, `dropdown-menu`, `empty`, `field`, `hover-card`, `input`, `input-group`, `input-otp`, `item`, `kbd`, `label`, `menubar`, `native-select`, `navigation-menu`, `pagination`, `popover`, `progress`, `radio-group`, `resizable`, `scroll-area`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `slider`, `spinner`, `switch`, `table`, `tabs`, `tag`, `textarea`, `toast`, `toggle`, `toggle-group`, `tooltip`, `tree`, `typography`.
- **CMS (`@/components/cms/*`, 8 items)**: `file-upload`, `pro-descriptions`, `pro-modal`, `pro-table`, `row-action-bar`, `schema-form`, `search-form`, `tree-select`.
- **AI (`@/components/ai/*`, 9 items)**: `attachment`, `bubble`, `code-block`, `marker`, `message`, `message-scroller`, `prompt-input`, `questionnaire`, `trace`.
- **Support (`lib`/`hooks`/`style`)**: `use-animated-icon`, `use-composition`, `use-highlighted-code`, `use-mobile`, `animated-icons`, `date`, `highlighter`, `options`, `scroll-fade`, `utils`, `theme`.
