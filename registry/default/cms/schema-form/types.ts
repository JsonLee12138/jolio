import type * as React from "react";
import type { z } from "zod";
import type { FileUploadProps, UploadFileItem } from "@/components/cms/file-upload";
import type { TreeSelectProps } from "@/components/cms/tree-select";
import type { Button } from "@/components/ui/button";
import type { CheckboxProps } from "@/components/ui/checkbox";
import type { CheckboxGroupShorthandProps } from "@/components/ui/checkbox-group";
import type {
  ComboboxRenderTagContext,
  ComboboxShorthandBaseProps,
} from "@/components/ui/combobox";
import type {
  DatePickerSingleFormattedProps,
  DateRangePickerFormattedProps,
} from "@/components/ui/date-picker";
import type { DateTimePickerFormattedProps } from "@/components/ui/date-time-picker";
import type { InputProps } from "@/components/ui/input";
import type { RadioGroupShorthandProps } from "@/components/ui/radio-group";
import type { SelectRenderTagContext, SelectShorthandBaseProps } from "@/components/ui/select";
import type { Slider } from "@/components/ui/slider";
import type { Switch } from "@/components/ui/switch";
import type { Textarea } from "@/components/ui/textarea";
import type { TreeNodeData } from "@/components/ui/tree";
import type { NormalizedOption, OptionPrimitive } from "@/lib/options";
import type { DataPrimitive } from "@/lib/utils";

export type SchemaFormAtom = DataPrimitive | UploadFileItem;

export interface SchemaFormRow {
  [key: string]: SchemaFormAtom | ReadonlyArray<SchemaFormAtom>;
}

export type SchemaFormFieldValue =
  | SchemaFormAtom
  | SchemaFormRow
  | ReadonlyArray<SchemaFormAtom | SchemaFormRow>;

export interface SchemaFormValues {
  [key: string]: SchemaFormFieldValue;
}

export interface SchemaFormErrorSnapshot {
  errors: Record<string, string>;
  formError?: string;
  submitFailureCount: number;
}

export interface SchemaFormCustomWidgets {
  /** Marker interface intended for TypeScript module augmentation by consumers. */
  readonly __brand?: never;
}

export type WidgetLabelMode = "control" | "group";

export type WidgetExtraProps = object;

export type BuiltInWidgetType =
  | "input"
  | "textarea"
  | "password"
  | "number"
  | "select"
  | "combobox"
  | "radio"
  | "checkbox"
  | "switch"
  | "date"
  | "datetime"
  | "dateRange"
  | "slider"
  | "file"
  | "image"
  | "treeSelect"
  | "array";

type CustomWidgetName = Exclude<keyof SchemaFormCustomWidgets, "__brand">;

export type WidgetType = BuiltInWidgetType | CustomWidgetName | (string & {});

export type SelectWidgetExtraProps = Omit<
  SelectShorthandBaseProps<OptionPrimitive>,
  | "id"
  | "disabled"
  | "readOnly"
  | "onBlur"
  | "aria-invalid"
  | "aria-describedby"
  | "aria-labelledby"
  | "children"
> & {
  multiple?: boolean;
  maxTagCount?: number;
  renderLabel?:
    | ((option: NormalizedOption<OptionPrimitive>) => React.ReactNode)
    | ((options: Array<NormalizedOption<OptionPrimitive>>) => React.ReactNode);
  renderTag?: (ctx: SelectRenderTagContext<OptionPrimitive>) => React.ReactNode;
  renderMaxTag?: (omittedOptions: Array<NormalizedOption<OptionPrimitive>>) => React.ReactNode;
};

export type ComboboxWidgetExtraProps = Omit<
  ComboboxShorthandBaseProps<OptionPrimitive>,
  | "id"
  | "disabled"
  | "readOnly"
  | "onBlur"
  | "aria-invalid"
  | "aria-describedby"
  | "aria-labelledby"
  | "children"
> & {
  multiple?: boolean;
  maxTagCount?: number;
  renderTag?: (ctx: ComboboxRenderTagContext<OptionPrimitive>) => React.ReactNode;
  renderMaxTag?: (omittedOptions: Array<NormalizedOption<OptionPrimitive>>) => React.ReactNode;
};

export type RadioWidgetExtraProps = Omit<
  RadioGroupShorthandProps<OptionPrimitive>,
  | "id"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "onBlur"
  | "disabled"
  | "aria-invalid"
  | "aria-describedby"
  | "aria-labelledby"
  | "children"
>;

export type CheckboxWidgetExtraProps = Omit<
  CheckboxProps,
  | "id"
  | "checked"
  | "defaultChecked"
  | "onCheckedChange"
  | "onBlur"
  | "disabled"
  | "aria-invalid"
  | "aria-describedby"
  | "aria-labelledby"
> &
  Omit<
    CheckboxGroupShorthandProps<OptionPrimitive>,
    | "id"
    | "value"
    | "defaultValue"
    | "onValueChange"
    | "onBlur"
    | "disabled"
    | "aria-invalid"
    | "aria-describedby"
    | "aria-labelledby"
    | "children"
  >;

export interface SliderWidgetExtraProps extends Omit<
  React.ComponentProps<typeof Slider>,
  | "id"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "onValueCommitted"
  | "disabled"
  | "aria-labelledby"
  | "aria-describedby"
> {
  showValue?: boolean;
  formatValue?: (value: number) => React.ReactNode;
}

export interface ArrayWidgetExtraProps {
  columns?: 1 | 2 | 3;
  emptyText?: React.ReactNode;
  itemTitle?: (index: number) => React.ReactNode;
  sortable?: boolean;
  addButtonProps?: Omit<React.ComponentProps<typeof Button>, "onClick" | "disabled" | "type">;
  className?: string;
}

export interface BuiltInWidgetPropsMap {
  input: Omit<
    InputProps,
    | "id"
    | "value"
    | "defaultValue"
    | "onChange"
    | "onBlur"
    | "disabled"
    | "readOnly"
    | "aria-invalid"
    | "aria-describedby"
  >;
  password: Omit<
    InputProps,
    | "id"
    | "type"
    | "value"
    | "defaultValue"
    | "onChange"
    | "onBlur"
    | "disabled"
    | "readOnly"
    | "aria-invalid"
    | "aria-describedby"
  >;
  number: Omit<
    InputProps,
    | "id"
    | "type"
    | "value"
    | "defaultValue"
    | "onChange"
    | "onBlur"
    | "disabled"
    | "readOnly"
    | "aria-invalid"
    | "aria-describedby"
  >;
  textarea: Omit<
    React.ComponentProps<typeof Textarea>,
    | "id"
    | "value"
    | "defaultValue"
    | "onChange"
    | "onBlur"
    | "disabled"
    | "readOnly"
    | "aria-invalid"
    | "aria-describedby"
  >;
  select: SelectWidgetExtraProps;
  combobox: ComboboxWidgetExtraProps;
  radio: RadioWidgetExtraProps;
  checkbox: CheckboxWidgetExtraProps;
  switch: Omit<
    React.ComponentProps<typeof Switch>,
    | "id"
    | "checked"
    | "defaultChecked"
    | "onCheckedChange"
    | "onBlur"
    | "disabled"
    | "aria-invalid"
    | "aria-describedby"
    | "aria-labelledby"
  >;
  date: Omit<
    DatePickerSingleFormattedProps<undefined>,
    | "id"
    | "value"
    | "defaultValue"
    | "valueFormat"
    | "onChange"
    | "onBlur"
    | "disabled"
    | "readOnly"
    | "aria-invalid"
    | "aria-describedby"
  > & {
    valueFormat?: string;
  };
  datetime: Omit<
    DateTimePickerFormattedProps<undefined>,
    | "id"
    | "value"
    | "defaultValue"
    | "valueFormat"
    | "onChange"
    | "onBlur"
    | "disabled"
    | "readOnly"
    | "aria-invalid"
    | "aria-describedby"
  > & {
    valueFormat?: string;
  };
  dateRange: Omit<
    DateRangePickerFormattedProps<undefined>,
    | "id"
    | "value"
    | "defaultValue"
    | "valueFormat"
    | "onChange"
    | "onBlur"
    | "disabled"
    | "readOnly"
    | "aria-invalid"
    | "aria-describedby"
  > & {
    valueFormat?: string;
  };
  slider: SliderWidgetExtraProps;
  file: Omit<
    FileUploadProps,
    | "id"
    | "value"
    | "defaultValue"
    | "onChange"
    | "disabled"
    | "aria-labelledby"
    | "aria-describedby"
    | "aria-invalid"
  >;
  image: Omit<
    FileUploadProps,
    | "id"
    | "value"
    | "defaultValue"
    | "onChange"
    | "disabled"
    | "aria-labelledby"
    | "aria-describedby"
    | "aria-invalid"
  >;
  treeSelect: Omit<
    TreeSelectProps,
    | "id"
    | "value"
    | "defaultValue"
    | "onChange"
    | "disabled"
    | "aria-labelledby"
    | "aria-describedby"
    | "aria-invalid"
  >;
  array: ArrayWidgetExtraProps;
}

type ResolveCustomWidgetProps<K extends CustomWidgetName> = [SchemaFormCustomWidgets[K]] extends [
  never,
]
  ? WidgetExtraProps
  : SchemaFormCustomWidgets[K] extends boolean
    ? WidgetExtraProps
    : SchemaFormCustomWidgets[K] extends WidgetExtraProps
      ? SchemaFormCustomWidgets[K]
      : WidgetExtraProps;

export type WidgetPropsFor<TWidget extends WidgetType | undefined> =
  TWidget extends BuiltInWidgetType
    ? BuiltInWidgetPropsMap[TWidget]
    : TWidget extends CustomWidgetName
      ? ResolveCustomWidgetProps<TWidget>
      : WidgetExtraProps;

export interface FieldOption {
  label: string;
  value: string | number | boolean;
  disabled?: boolean;
}

export interface FieldDependency<TValues = SchemaFormValues> {
  field: Extract<keyof TValues, string>;
  condition:
    | "equals"
    | "notEquals"
    | "greaterThan"
    | "lessThan"
    | "includes"
    | "notIncludes"
    | "truthy"
    | "falsy";
  value?: SchemaFormFieldValue;
  action: "show" | "hide" | "enable" | "disable";
}

export type FieldDependencyRef<TValues = SchemaFormValues> =
  | Extract<keyof TValues, string>
  | FieldDependency<TValues>;

export type FieldValidator<TValue = SchemaFormFieldValue, TValues = SchemaFormValues> =
  | z.ZodType
  | ((value: TValue, values: TValues) => string | undefined | Promise<string | undefined>);

export interface SchemaFormSection {
  key: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

export interface FieldCustomRenderContext<TValues = SchemaFormValues> {
  id: string;
  name: string;
  value: SchemaFormFieldValue;
  values: TValues;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  error?: string;
  onChange: (value: SchemaFormFieldValue) => void;
  onBlur: () => void;
}

interface FieldUIConfigBase<TValues = SchemaFormValues, TValue = SchemaFormFieldValue> {
  /** Standard JSON Schema title alias used as field label fallback. */
  title?: string;
  /** Primary field label (defaults to `title` or humanized schema key). */
  label?: string;
  /** Explicit display order (lower numbers render first; ties preserve schema order). */
  order?: number;
  placeholder?: string;
  description?: React.ReactNode;
  tooltip?: React.ReactNode;
  defaultValue?: TValue;
  disabled?: boolean | ((values: TValues) => boolean);
  readOnly?: boolean;
  hidden?: boolean | ((values: TValues) => boolean);
  span?: 1 | 2 | 3;
  required?: boolean;
  section?: string;
  options?: ReadonlyArray<FieldOption>;
  loadOptions?: (values: TValues) => Promise<ReadonlyArray<FieldOption>>;
  multiple?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  rows?: number;
  min?: number;
  max?: number;
  step?: number;
  dateFormat?: string;
  treeData?: ReadonlyArray<TreeNodeData>;
  treeCheckStrictly?: boolean;
  treeShowPath?: boolean;
  /** @deprecated Prefer `widgetProps` for `file` / `image` widgets. */
  uploadProps?: Omit<
    FileUploadProps,
    | "id"
    | "value"
    | "defaultValue"
    | "onChange"
    | "disabled"
    | "aria-labelledby"
    | "aria-describedby"
    | "aria-invalid"
  >;
  dependencies?: ReadonlyArray<FieldDependencyRef<TValues>>;
  resetOnDependencyChange?: boolean;
  preserveValueWhenHidden?: boolean;
  validator?: FieldValidator<TValue, TValues>;
  validatorTrigger?: SchemaFormValidatorTrigger;
  reValidateTrigger?: SchemaFormTriggerEvent;
  validateDebounce?: number;
  normalize?: (value: TValue) => TValue;
  derive?: (values: Partial<TValues>) => TValue;
  itemFields?: ReadonlyArray<SchemaFormFieldConfig<SchemaFormValues>>;
  minItems?: number;
  maxItems?: number;
  addText?: string;
  render?: (ctx: FieldCustomRenderContext<TValues>) => React.ReactNode;
}

type BuiltInWidgetFieldVariant<TValues, TValue> = {
  [W in BuiltInWidgetType]: FieldUIConfigBase<TValues, TValue> & {
    widget: W;
    widgetProps?: BuiltInWidgetPropsMap[W];
  };
}[BuiltInWidgetType];

type CustomWidgetFieldVariant<TValues, TValue> = [CustomWidgetName] extends [never]
  ? never
  : {
      [W in CustomWidgetName]: FieldUIConfigBase<TValues, TValue> & {
        widget: W;
        widgetProps?: ResolveCustomWidgetProps<W>;
      };
    }[CustomWidgetName];

type FallbackWidgetFieldVariant<TValues, TValue> = FieldUIConfigBase<TValues, TValue> & {
  widget?: string & {};
  widgetProps?: WidgetExtraProps;
};

export type FieldUIConfig<TValues = SchemaFormValues, TValue = SchemaFormFieldValue> =
  | BuiltInWidgetFieldVariant<TValues, TValue>
  | CustomWidgetFieldVariant<TValues, TValue>
  | FallbackWidgetFieldVariant<TValues, TValue>;

export type FieldUIConfigForWidget<
  TValues = SchemaFormValues,
  TValue = SchemaFormFieldValue,
  TWidget extends WidgetType | undefined = undefined,
> = [TWidget] extends [undefined]
  ? FieldUIConfig<TValues, TValue>
  : TWidget extends BuiltInWidgetType
    ? FieldUIConfigBase<TValues, TValue> & {
        widget: TWidget;
        widgetProps?: BuiltInWidgetPropsMap[TWidget];
      }
    : TWidget extends CustomWidgetName
      ? FieldUIConfigBase<TValues, TValue> & {
          widget: TWidget;
          widgetProps?: ResolveCustomWidgetProps<TWidget>;
        }
      : FieldUIConfigBase<TValues, TValue> & {
          widget?: TWidget;
          widgetProps?: WidgetExtraProps;
        };

export type SchemaFormFieldConfig<
  TValues = SchemaFormValues,
  TValue = SchemaFormFieldValue,
> = FieldUIConfig<TValues, TValue> & {
  name: Extract<keyof TValues, string>;
  label: string;
};

export type SchemaFieldMeta<
  TValues = SchemaFormValues,
  TValue = SchemaFormFieldValue,
  TWidget extends WidgetType | undefined = undefined,
> = FieldUIConfigForWidget<TValues, TValue, TWidget>;

export type FieldsUI<TValues = SchemaFormValues> = {
  [K in keyof TValues]?: FieldUIConfig<TValues, TValues[K]>;
};

export type InferSchemaValues<TSchema extends z.ZodType> =
  z.infer<TSchema> extends SchemaFormValues ? z.infer<TSchema> : SchemaFormValues;

export interface EvaluatedFieldState<TValues = SchemaFormValues> {
  config: SchemaFormFieldConfig<TValues>;
  hidden: boolean;
  disabled: boolean;
  required: boolean;
}

export type WidgetSize = "sm" | "default" | "lg";

export interface WidgetProps<
  TValue = SchemaFormFieldValue,
  TExtraProps extends WidgetExtraProps = WidgetExtraProps,
> {
  id: string;
  labelId: string;
  name: string;
  value: TValue;
  onChange: (value: TValue) => void;
  onBlur: () => void;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  describedBy?: string;
  size: WidgetSize;
  ui: FieldUIConfig<SchemaFormValues, SchemaFormFieldValue>;
  widgetProps?: TExtraProps;
  widgets?: WidgetRegistry;
  allValues?: SchemaFormValues;
  dependencyKeys?: ReadonlyArray<string>;
  nestedErrors?: Record<string, string>;
}

export interface WidgetComponentMetadata {
  labelMode?: WidgetLabelMode;
}

export type WidgetComponent = React.ComponentType<WidgetProps<SchemaFormFieldValue>> &
  WidgetComponentMetadata;

export interface DefineWidgetOptions<
  TValue extends SchemaFormFieldValue = SchemaFormFieldValue,
  TExtraProps extends WidgetExtraProps = WidgetExtraProps,
> {
  labelMode?: WidgetLabelMode;
  displayName?: string;
  render: (props: WidgetProps<TValue, TExtraProps>) => React.ReactNode;
}

export type WidgetRegistry = Record<string, WidgetComponent>;

export type SchemaFormTriggerEvent = "onChange" | "onBlur" | "onSubmit";

export type SchemaFormValidatorTrigger =
  | SchemaFormTriggerEvent
  | ReadonlyArray<SchemaFormTriggerEvent>;

export interface SchemaFormCommonConfig {
  columns?: 1 | 2 | 3;
  size?: WidgetSize;
  submitText?: React.ReactNode;
  cancelText?: React.ReactNode;
  showCancel?: boolean;
  card?: boolean;
  cardTitle?: React.ReactNode;
  cardDescription?: React.ReactNode;
  buttonAlign?: "left" | "center" | "right";
  hideFooter?: boolean;
  validatorTrigger?: SchemaFormValidatorTrigger;
  reValidateTrigger?: SchemaFormTriggerEvent;
  validateDebounce?: number;
  preserveHiddenValues?: boolean;
}

export interface SchemaFormConfig extends SchemaFormCommonConfig {
  widgets?: WidgetRegistry;
}

export interface SchemaFormInternalMeta<TValues = SchemaFormValues> {
  schema: z.ZodType<TValues>;
  fields: ReadonlyArray<SchemaFormFieldConfig<TValues>>;
  requiredFields: Set<string>;
  sections?: ReadonlyArray<SchemaFormSection>;
  validatorTrigger: SchemaFormValidatorTrigger;
  reValidateTrigger: SchemaFormTriggerEvent;
  validateDebounce: number;
  subscribeValues: (listener: () => void) => () => void;
  getValuesSnapshot: () => TValues;
  subscribeErrors: (listener: () => void) => () => void;
  getErrorsSnapshot: () => SchemaFormErrorSnapshot;
}

export interface SchemaFormInstance<TValues = SchemaFormValues> {
  values: TValues;
  errors: Record<string, string>;
  formError?: string;
  isSubmitting: boolean;
  canSubmit: boolean;
  getValues: () => TValues;
  submit: () => Promise<boolean>;
  reset: (nextValues?: Partial<TValues>) => void;
  setFieldValue: <K extends Extract<keyof TValues, string>>(name: K, value: TValues[K]) => void;
  getFieldValue: <K extends Extract<keyof TValues, string>>(name: K) => TValues[K];
  setValues: (nextValues: Partial<TValues>) => void;
  setFieldError: (name: Extract<keyof TValues, string> | (string & {}), message?: string) => void;
  setErrors: (nextErrors: Record<string, string>, nextFormError?: string) => void;
  setFormError: (message?: string) => void;
  clearErrors: () => void;
  handleBlur: (name: string) => void;
  validate: () => Promise<boolean>;
  validateField: (name: string) => Promise<string | undefined>;
  _meta: SchemaFormInternalMeta<TValues>;
}

export interface UseSchemaFormOptions<
  TSchema extends z.ZodType = z.ZodType,
  TValues extends SchemaFormValues = InferSchemaValues<TSchema>,
> {
  schema: TSchema;
  fieldsUI?: FieldsUI<TValues>;
  sections?: ReadonlyArray<SchemaFormSection>;
  defaultValues?: Partial<TValues>;
  validatorTrigger?: SchemaFormValidatorTrigger;
  reValidateTrigger?: SchemaFormTriggerEvent;
  validateDebounce?: number;
  preserveHiddenValues?: boolean;
  onSubmit?: (values: TValues) => void | Promise<void>;
  onValuesChange?: (changedKeys: string[], allValues: TValues, prevValues: TValues) => void;
}

export interface SchemaFormRendererProps<
  TValues = SchemaFormValues,
> extends SchemaFormCommonConfig {
  form: SchemaFormInstance<TValues>;
  sections?: ReadonlyArray<SchemaFormSection>;
  onCancel?: () => void;
  loading?: boolean;
  disabled?: boolean;
  widgets?: WidgetRegistry;
  footer?: (
    form: SchemaFormInstance<TValues>,
    state: { canSubmit: boolean; isSubmitting: boolean },
  ) => React.ReactNode;
  className?: string;
}

export interface SchemaFormProps<
  TSchema extends z.ZodType = z.ZodType,
  TValues extends SchemaFormValues = InferSchemaValues<TSchema>,
> extends Omit<SchemaFormRendererProps<TValues>, "form"> {
  schema: TSchema;
  fieldsUI?: FieldsUI<TValues>;
  initialValues?: Partial<TValues>;
  onSubmit: (values: TValues) => void | Promise<void>;
  onValuesChange?: (changedKeys: string[], allValues: TValues, prevValues: TValues) => void;
}
