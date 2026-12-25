# Ant Design / MUI / Custom UI → Jolio Playbooks

Use this map when migrating non-shadcn libraries. Prefer collapsing boilerplate into Jolio's `cms` and `ai` tiers rather than recreating legacy wrapper APIs.

## 1. Component Equivalence

| Legacy Concept (AntD / MUI / Custom)                   | Jolio Target                                                                                               | Migration Note                                                            |
| :----------------------------------------------------- | :--------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------ |
| `Button` (`loading`, `type="primary"\|"link"\|"text"`) | `Button` (`variant="default"\|"outline"\|"secondary"\|"ghost"\|"link"\|"plain"\|"destructive"`, `loading`) | Map form-picker triggers to `variant="control"`                           |
| `Input` / `Input.Password` (`allowClear`)              | `Input` (`clearable`, `type="password"` with built-in `passwordToggle`)                                    | Remove manual wrapper divs                                                |
| `Select` / `Autocomplete`                              | `Select` (`options`) or `Combobox` (searchable/multi-tag)                                                  | >8 items or search → `Combobox`                                           |
| `TreeSelect`                                           | `@jolio/tree-select` (`TreeSelect`)                                                                        | Built on Jolio `Tree`                                                     |
| `Radio.Group` (`optionType="button"`)                  | `RadioGroup` (`options`, `optionType="button"`) or `ToggleGroup`                                           | Use `ToggleGroup` for mode toggles                                        |
| `Checkbox.Group`                                       | `CheckboxGroup` (`options`, `showCheckAll`)                                                                | Built-in select-all support                                               |
| `DatePicker` / `RangePicker`                           | `DatePicker` / `DateTimePicker`                                                                            | Uses `dayjs` formatting helpers (`@/lib/date`)                            |
| `Modal` / `Drawer` / `Modal.confirm`                   | `Dialog` / `Sheet` / `AlertDialog` or `ProModal` + `useModal` + `useConfirm`                               | Use `AlertDialog`/`useConfirm` strictly for irreversible actions          |
| `message` / `notification` / `Snackbar`                | `Toast` (`<Toaster>` + `toast.add(...)`)                                                                   | Toast viewport renders above modals (`z-[100]`)                           |
| `Tag` (closable) / `Badge` (count/status)              | `Tag` (`onRemove`) / `Badge`                                                                               | Keep inline `X` remove icons static                                       |
| `Descriptions`                                         | `ProDescriptions`                                                                                          | Use instead of disabled inputs                                            |
| `Table` + search + toolbar + column config             | `ProTable` + `SearchForm` + `RowActionBar`                                                                 | Collapse custom CRUD state into `useProTableQuery` + `useColumnSettings`  |
| `Form` / schema-driven form                            | `Field` (simple) or `SchemaForm` + `useSchemaForm` (Zod v4)                                                | Defaults: `validatorTrigger: "onSubmit"`, `reValidateTrigger: "onChange"` |
| `Upload`                                               | `FileUpload` (`dropzone`, list, image variants)                                                            | Wire `onUpload` handler; retry icon disables hover animation              |
| `Empty` / `Spin` / `Skeleton`                          | `Empty` / `Spinner` / `Skeleton`                                                                           | Replace custom `animate-pulse` divs                                       |
| AI chat list / tool trace / code card                  | `MessageScroller`, `Message`, `Bubble`, `Trace`, `Attachment`, `Marker`, `CodeBlock`, `Questionnaire`      | Remove custom `ResizeObserver` stick-to-bottom hooks                      |

## 2. Incremental Style & Theme Coexistence

- **Do not import two competing global CSS resets** blindly. Keep legacy library styles scoped while migrating module by module.
- **Map brand colors once** in Tailwind theme CSS (`:root` / `.dark` / `@theme inline`) or `uno.config.*` (`presetShadcn(...)` / `theme`). Never rewrite Jolio component `.tsx` or `.module.css` to match legacy palettes.
- **UnoCSS hosts**: keep `presetWind4()`, `unocss-preset-animations`, `unocss-preset-shadcn`, and an empty `tailwind.config.ts` anchor (`export default {}`) so `shadcn add @jolio/...` works throughout migration.
- **Drop legacy runtime dependencies last**: uninstall `antd`, `@mui/*`, emotion, or old icon kits only after `grep` shows zero imports left.
