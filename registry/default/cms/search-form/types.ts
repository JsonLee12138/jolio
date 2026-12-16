import type * as React from "react";
import type {
  DatePickerSingleDayjsProps,
  DatePickerSingleType,
  DateRangePickerDayjsProps,
  DateRangePickerType,
} from "@/components/ui/date-picker";
import type {
  DateTimePickerDayjsProps,
  DateTimeRangePickerDayjsProps,
} from "@/components/ui/date-time-picker";
import type { Input } from "@/components/ui/input";
import type { DateLike, DateShortcut } from "@/lib/date";
import type { DataPrimitive } from "@/lib/utils";

export type SearchFormBreakPoint = "xs" | "sm" | "md" | "lg" | "xl";

export interface SearchFormResponsive {
  span?: number;
  offset?: number;
}

export type SearchFormColumns = number | Partial<Record<SearchFormBreakPoint, number>>;

export type SearchFormLabelLayout = "top" | "inline";

export type SearchFormAtom = DataPrimitive | DateLike;

export type SearchFormFieldValue = SearchFormAtom | ReadonlyArray<SearchFormAtom>;

export interface SearchFormValues {
  [key: string]: SearchFormFieldValue;
}

export interface SearchFieldOption {
  label: string;
  value: string;
  disabled?: boolean;
  [key: string]: DataPrimitive;
}

export interface SearchFieldNames {
  label?: string;
  value?: string;
  disabled?: string;
}

export type SearchFieldOptionsSource =
  | ReadonlyArray<SearchFieldOption>
  | (() => Promise<ReadonlyArray<SearchFieldOption>>);

export interface SearchFieldRenderScope<TValues extends SearchFormValues = SearchFormValues> {
  value: SearchFormFieldValue;
  onChange: (value: SearchFormFieldValue) => void;
  values: Partial<TValues>;
  setFieldValue: <K extends keyof TValues & string>(name: K, value: SearchFormFieldValue) => void;
  field: SearchFieldConfig<TValues>;
  id: string;
  placeholder: string;
  clearable: boolean;
  disabled: boolean;
  options: ReadonlyArray<SearchFieldOption>;
  loadingOptions: boolean;
}

interface SearchFieldBase<TValues extends SearchFormValues = SearchFormValues> {
  /** Field key in form values object. */
  name: Extract<keyof TValues, string>;
  /** Visible field label. */
  label: string;
  /** Optional help tooltip rendered beside the label. */
  tooltip?: React.ReactNode;
  /** Sort priority (smaller numbers appear first). */
  order?: number;
  /** Initial / reset value for this field. */
  defaultValue?: SearchFormFieldValue;
  /** Column span at default breakpoints. */
  span?: number;
  /** Leading empty column offset. */
  offset?: number;
  xs?: SearchFormResponsive;
  sm?: SearchFormResponsive;
  md?: SearchFormResponsive;
  lg?: SearchFormResponsive;
  xl?: SearchFormResponsive;
  /** Input or selector placeholder text. */
  placeholder?: string;
  /** Whether a clear button is shown when non-empty (defaults to true when defaultValue is undefined). */
  clearable?: boolean;
  /** Disables this individual field. */
  disabled?: boolean;
  /** Hides this field from layout and collapse calculation. */
  hidden?: boolean;
  /** Additional classes applied to the SearchFormItem container. */
  className?: string;
  /** Unused directly at runtime; preserves generic inference across field arrays. */
  _valueType?: TValues;
}

export interface SearchInputFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "input";
  /** Trims leading/trailing whitespace on submit (defaults to form-level `trim`). */
  trim?: boolean;
  inputProps?: Omit<
    React.ComponentProps<typeof Input>,
    "id" | "value" | "defaultValue" | "onChange" | "clearable" | "placeholder" | "disabled"
  >;
}

export interface SearchNumberFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "number";
  min?: number;
  max?: number;
  step?: number;
  inputProps?: Omit<
    React.ComponentProps<typeof Input>,
    | "id"
    | "type"
    | "value"
    | "defaultValue"
    | "onChange"
    | "clearable"
    | "placeholder"
    | "disabled"
    | "min"
    | "max"
    | "step"
  >;
}

export interface SearchNumberRangeFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "number-range";
  min?: number;
  max?: number;
  step?: number;
  startPlaceholder?: string;
  endPlaceholder?: string;
  separator?: React.ReactNode;
}

export interface SearchSelectFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "select";
  options: SearchFieldOptionsSource;
  fieldNames?: SearchFieldNames;
  /** Optional explicit reset item label inside the dropdown when clearable. */
  allLabel?: string;
}

export interface SearchComboboxFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "combobox";
  options: SearchFieldOptionsSource;
  fieldNames?: SearchFieldNames;
  multiple?: boolean;
  emptyText?: React.ReactNode;
}

export type SearchPickerExtraProps<T> = Partial<
  Omit<
    T,
    | "id"
    | "type"
    | "value"
    | "defaultValue"
    | "onChange"
    | "clearable"
    | "disabled"
    | "placeholder"
    | "startPlaceholder"
    | "endPlaceholder"
    | "format"
    | "valueFormat"
    | "shortcuts"
  >
>;

export interface SearchDateFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "date";
  pickerType?: DatePickerSingleType;
  format?: string;
  valueFormat?: string;
  shortcuts?: Array<DateShortcut<DateLike>>;
  pickerProps?: SearchPickerExtraProps<DatePickerSingleDayjsProps>;
}

export interface SearchDateRangeFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "date-range";
  pickerType?: DateRangePickerType;
  format?: string;
  valueFormat?: string;
  startPlaceholder?: string;
  endPlaceholder?: string;
  shortcuts?: Array<DateShortcut<[DateLike, DateLike]>>;
  pickerProps?: SearchPickerExtraProps<DateRangePickerDayjsProps>;
}

export interface SearchDateTimeFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "datetime";
  format?: string;
  valueFormat?: string;
  shortcuts?: Array<DateShortcut<DateLike>>;
  pickerProps?: SearchPickerExtraProps<DateTimePickerDayjsProps>;
}

export interface SearchDateTimeRangeFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "datetime-range";
  format?: string;
  valueFormat?: string;
  startPlaceholder?: string;
  endPlaceholder?: string;
  shortcuts?: Array<DateShortcut<[DateLike, DateLike]>>;
  pickerProps?: SearchPickerExtraProps<DateTimeRangePickerDayjsProps>;
}

export interface SearchSwitchFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "switch";
  checkedLabel?: React.ReactNode;
  uncheckedLabel?: React.ReactNode;
}

export interface SearchCustomFieldConfig<
  TValues extends SearchFormValues = SearchFormValues,
> extends SearchFieldBase<TValues> {
  type: "custom";
  options?: SearchFieldOptionsSource;
  fieldNames?: SearchFieldNames;
  render: (scope: SearchFieldRenderScope<TValues>) => React.ReactNode;
}

export type SearchFieldConfig<TValues extends SearchFormValues = SearchFormValues> =
  | SearchInputFieldConfig<TValues>
  | SearchNumberFieldConfig<TValues>
  | SearchNumberRangeFieldConfig<TValues>
  | SearchSelectFieldConfig<TValues>
  | SearchComboboxFieldConfig<TValues>
  | SearchDateFieldConfig<TValues>
  | SearchDateRangeFieldConfig<TValues>
  | SearchDateTimeFieldConfig<TValues>
  | SearchDateTimeRangeFieldConfig<TValues>
  | SearchSwitchFieldConfig<TValues>
  | SearchCustomFieldConfig<TValues>;

export interface SearchFormActionsRenderContext {
  collapsed: boolean;
  toggleCollapsed: () => void;
  showCollapse: boolean;
  hiddenActiveCount: number;
  loading: boolean;
  reset: () => void;
}

export interface SearchFormProps<TValues extends SearchFormValues = SearchFormValues> extends Omit<
  React.ComponentProps<"form">,
  "onSubmit" | "onReset" | "children"
> {
  /** Declarative search field schemas (sorted stably by `order`). */
  fields?: ReadonlyArray<SearchFieldConfig<TValues>>;
  /** Composable `SearchFormItem` / `SearchFormActions` children. */
  children?: React.ReactNode;
  /** Controlled search form values. */
  values?: Partial<TValues>;
  /** Initial search form values in uncontrolled mode (merged over per-field `defaultValue`). */
  defaultValues?: Partial<TValues>;
  /** Called whenever any field changes or the form resets. */
  onValuesChange?: (values: Partial<TValues>) => void;
  /** Called when the user submits the search form (cleaned by `trim` and `omitEmpty`). */
  onSearch?: (values: Partial<TValues>) => void;
  /** Called after the form resets to its initial values. */
  onReset?: (values: Partial<TValues>) => void;
  /** Responsive column count or fixed number of columns. Defaults to `{ xs: 1, sm: 2, md: 2, lg: 3, xl: 4 }`. */
  columns?: SearchFormColumns;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** Initial collapsed state in uncontrolled mode (defaults to `true`). */
  defaultCollapsed?: boolean;
  /** Called when collapse state toggles. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Number of rows shown when collapsed (defaults to `1`). */
  collapsedRows?: number;
  /** Enables automatic collapse when fields exceed `collapsedRows` (defaults to `true`). */
  collapsible?: boolean;
  /** Field label arrangement (`"top"` by default, or `"inline"`). */
  labelLayout?: SearchFormLabelLayout;
  /** Optional fixed label width when `labelLayout="inline"`. */
  labelWidth?: number | string;
  /** Shows spinner and disables search submission while loading. */
  loading?: boolean;
  /** Disables all fields and action controls. */
  disabled?: boolean;
  /** Strips empty values (`""`, `null`, `undefined`, `[]`, empty ranges) before calling `onSearch` / `onReset`. Defaults to `true`. */
  omitEmpty?: boolean;
  /** Trims string input values before calling `onSearch` / `onReset`. Defaults to `true`. */
  trim?: boolean;
  /** Search submit button label (defaults to `"Search"`). */
  searchLabel?: React.ReactNode;
  /** Reset button label (defaults to `"Reset"`). */
  resetLabel?: React.ReactNode;
  /** Expand toggle label (defaults to `"Expand"`). */
  expandLabel?: React.ReactNode;
  /** Collapse toggle label (defaults to `"Collapse"`). */
  collapseLabel?: React.ReactNode;
  /** Shows the Reset button (defaults to `true`). */
  showReset?: boolean;
  /** Grid column span occupied by `SearchFormActions` (defaults to `1`). */
  actionsSpan?: number;
  /** Custom action renderer replacing default Search / Reset / Expand buttons. */
  renderActions?: (context: SearchFormActionsRenderContext) => React.ReactNode;
}

export interface SearchFormItemProps {
  /** Visible label text or element. */
  label?: React.ReactNode;
  /** Target control `id` for `<Label htmlFor>` accessibility association. */
  htmlFor?: string;
  /** External label `id` when using `aria-labelledby` (e.g. with Select). */
  labelId?: string;
  /** Optional help tooltip rendered beside the label. */
  tooltip?: React.ReactNode;
  /** Marks a composable item as having an active non-default filter when collapsed. */
  active?: boolean;
  span?: number;
  offset?: number;
  xs?: SearchFormResponsive;
  sm?: SearchFormResponsive;
  md?: SearchFormResponsive;
  lg?: SearchFormResponsive;
  xl?: SearchFormResponsive;
  className?: string;
  children?: React.ReactNode;
}

export interface SearchFormActionsProps extends React.ComponentProps<"div"> {
  span?: number;
}
