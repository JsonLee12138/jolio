import { z } from "zod";
import { isBoolean, isDataRecord, isFunction, isNumber, isString } from "@/lib/utils";
import type {
  BuiltInWidgetType,
  EvaluatedFieldState,
  FieldDependency,
  FieldDependencyRef,
  FieldOption,
  FieldsUI,
  FieldUIConfig,
  FieldUIConfigForWidget,
  FieldValidator,
  SchemaFormFieldConfig,
  SchemaFormFieldValue,
  SchemaFormValues,
  WidgetType,
} from "./types";

interface ZodV4CheckLike {
  _zod?: {
    def?: {
      check?: string;
      minimum?: number;
      maximum?: number;
    };
  };
}

interface ZodInspectDef {
  type?: string;
  innerType?: z.ZodType;
  in?: z.ZodType;
  schema?: z.ZodType;
  element?: z.ZodType;
  defaultValue?: SchemaFormFieldValue | (() => SchemaFormFieldValue);
  entries?: Record<string, string | number>;
  values?: ReadonlyArray<string | number | boolean>;
  checks?: ReadonlyArray<ZodV4CheckLike>;
}

interface ZodInspectNode extends z.ZodType {
  def: z.ZodType["def"] & ZodInspectDef;
  options?: ReadonlyArray<string | number | z.ZodType>;
  values?: ReadonlySet<string | number | boolean>;
  minValue?: number | null;
  maxValue?: number | null;
  format?: string | null;
  description?: string;
}

interface ArrayBounds {
  minItems?: number;
  maxItems?: number;
}

export interface ZodValidationResult {
  valid: boolean;
  fieldErrors: Record<string, string>;
  formError?: string;
}

export interface SubmissionPayloadResult<TValues> {
  payload: SchemaFormValues;
  hiddenFieldNames: Set<string>;
  visibleFieldConfigs: SchemaFormFieldConfig<TValues>[];
}

function asInspectNode(node: z.ZodType): ZodInspectNode {
  // SAFETY: Zod v4 schema instances expose `.def`, numeric/date metadata, and `.meta()` inspected read-only here.
  return node as ZodInspectNode;
}

/** Typed helper for passing SchemaForm UI/behavior metadata into Zod `.meta(fieldMeta({ ... }))`. */
export function fieldMeta<
  TValues = SchemaFormValues,
  TValue = SchemaFormFieldValue,
  TWidget extends WidgetType | undefined = undefined,
>(meta: FieldUIConfigForWidget<TValues, TValue, TWidget>): z.GlobalMeta {
  const globalMeta: z.GlobalMeta = {};
  Object.assign(globalMeta, meta);

  return globalMeta;
}

function humanizeFieldName(name: string): string {
  const spaced = name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim();

  if (!spaced) {
    return name;
  }

  return spaced
    .split(/\s+/)
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

function stripUndefinedKeys<T extends object>(obj: T): Partial<T> {
  const out: Partial<T> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      Object.assign(out, { [key]: value });
    }
  }

  return out;
}

function collectWrapperChain(node: z.ZodType | undefined): ZodInspectNode[] {
  const chain: ZodInspectNode[] = [];
  let current = node;

  while (current && chain.length < 32) {
    const inspected = asInspectNode(current);
    chain.push(inspected);
    current = inspected.def.innerType ?? inspected.def.in ?? inspected.def.schema;
  }

  return chain;
}

function unwrapObjectFields(node: z.ZodType | undefined): Record<string, z.ZodType> | undefined {
  let current = node;
  let guard = 0;

  while (current && guard < 32) {
    if (current instanceof z.ZodObject) {
      // SAFETY: `z.ZodObject.shape` maps field keys to `z.ZodType` schema entries in Zod v4.
      return current.shape as Record<string, z.ZodType>;
    }

    const inspected = asInspectNode(current);
    current = inspected.def.innerType ?? inspected.def.in ?? inspected.def.schema;
    guard += 1;
  }

  return undefined;
}

function extractNodeMeta(node: ZodInspectNode): Partial<FieldUIConfig<SchemaFormValues>> {
  const rawMeta = node.meta();
  const cleaned: Partial<FieldUIConfig<SchemaFormValues>> = {};

  if (rawMeta) {
    Object.assign(cleaned, stripUndefinedKeys(rawMeta));
  }

  if (
    cleaned.description === undefined &&
    isString(node.description) &&
    node.description.length > 0
  ) {
    cleaned.description = node.description;
  }

  return cleaned;
}

function isZodNodeRequired(node: z.ZodType | undefined): boolean {
  let current = node;
  let guard = 0;

  while (current && guard < 32) {
    const inspected = asInspectNode(current);
    const typeName = inspected.def.type;

    if (typeName === "optional" || typeName === "nullable") {
      return false;
    }

    if (
      typeName === "default" ||
      typeName === "prefault" ||
      typeName === "catch" ||
      typeName === "readonly" ||
      typeName === "pipe"
    ) {
      current = inspected.def.innerType ?? inspected.def.in ?? inspected.def.schema;
      guard += 1;
      continue;
    }

    if (typeName === "boolean") {
      return false;
    }

    return true;
  }

  return false;
}

type ZodCandidate<TValues extends SchemaFormValues = SchemaFormValues> =
  | SchemaFormFieldValue
  | FieldValidator<SchemaFormFieldValue, TValues>
  | undefined;

export function isZodSchema<TValues extends SchemaFormValues = SchemaFormValues>(
  candidate: ZodCandidate<TValues>,
): candidate is z.ZodType {
  return (
    typeof candidate === "object" &&
    candidate !== null &&
    "safeParse" in candidate &&
    typeof candidate.safeParse === "function"
  );
}

export function inferRequiredFields(schema?: z.ZodType): Set<string> {
  const required = new Set<string>();

  if (!schema) {
    return required;
  }

  const objectFields = unwrapObjectFields(schema);

  if (!objectFields) {
    return required;
  }

  for (const [key, fieldSchema] of Object.entries(objectFields)) {
    if (isZodNodeRequired(fieldSchema)) {
      required.add(key);
    }
  }

  return required;
}

function extractEnumOptions(node: ZodInspectNode): FieldOption[] {
  const rawValues = Array.isArray(node.options)
    ? node.options.filter((val): val is string | number => isString(val) || isNumber(val))
    : node.def.entries
      ? Object.values(node.def.entries)
      : [];

  return rawValues.map((val) => ({
    label: humanizeFieldName(String(val)),
    value: val,
  }));
}

function isZodSchemaObject(val: unknown): val is z.ZodType {
  return isDataRecord(val) && "safeParse" in val && isFunction(val.safeParse);
}

function extractLiteralUnionOptions(node: ZodInspectNode): FieldOption[] | undefined {
  if (node.def.type !== "union" || !Array.isArray(node.options)) {
    return undefined;
  }

  const collected: FieldOption[] = [];

  for (const member of node.options) {
    if (!isZodSchemaObject(member)) {
      return undefined;
    }

    const inspected = asInspectNode(member);

    if (inspected.def.type !== "literal") {
      return undefined;
    }

    const literalVals =
      inspected.values instanceof Set
        ? Array.from(inspected.values)
        : Array.isArray(inspected.def.values)
          ? inspected.def.values
          : [];

    if (literalVals.length === 0) {
      return undefined;
    }

    for (const val of literalVals) {
      if (!isString(val) && !isNumber(val) && !isBoolean(val)) {
        return undefined;
      }

      collected.push({
        label: humanizeFieldName(String(val)),
        value: val,
      });
    }
  }

  return collected.length > 0 ? collected : undefined;
}

function extractArrayBounds(node: ZodInspectNode): ArrayBounds {
  let minItems: number | undefined;
  let maxItems: number | undefined;

  for (const chk of node.def.checks ?? []) {
    const def = chk?._zod?.def;

    if (!def) {
      continue;
    }

    if (def.check === "min_length" && isNumber(def.minimum)) {
      minItems = def.minimum;
    } else if (def.check === "max_length" && isNumber(def.maximum)) {
      maxItems = def.maximum;
    }
  }

  return { minItems, maxItems };
}

function introspectZodField(
  name: string,
  node: z.ZodType,
): SchemaFormFieldConfig<SchemaFormValues> {
  const chain = collectWrapperChain(node);
  const core = chain[chain.length - 1];

  // Merge metadata inner -> outer so metadata placed before .optional()/.default()
  // is preserved and outer wrappers win on conflicts.
  const mergedMeta: Partial<FieldUIConfig<SchemaFormValues>> = {};

  for (let i = chain.length - 1; i >= 0; i -= 1) {
    Object.assign(mergedMeta, extractNodeMeta(chain[i]));
  }

  let inferredDefaultValue: SchemaFormFieldValue;

  for (const link of chain) {
    const typeName = link.def.type;

    if ((typeName === "default" || typeName === "prefault") && "defaultValue" in link.def) {
      const rawDefault = link.def.defaultValue;
      inferredDefaultValue = isFunction(rawDefault) ? rawDefault() : rawDefault;
      break;
    }
  }

  let inferredWidget: BuiltInWidgetType = "input";
  let inferredOptions: ReadonlyArray<FieldOption> | undefined;
  let inferredMin: number | undefined;
  let inferredMax: number | undefined;
  let inferredMultiple: boolean | undefined;
  let inferredMinItems: number | undefined;
  let inferredMaxItems: number | undefined;
  let inferredItemFields: ReadonlyArray<SchemaFormFieldConfig<SchemaFormValues>> | undefined;

  const coreType = core?.def.type;

  if (coreType === "boolean") {
    inferredWidget = "switch";
  } else if (coreType === "number" || coreType === "int") {
    inferredWidget = "number";

    if (isNumber(core.minValue) && Number.isFinite(core.minValue)) {
      inferredMin = core.minValue;
    }

    if (isNumber(core.maxValue) && Number.isFinite(core.maxValue)) {
      inferredMax = core.maxValue;
    }
  } else if (coreType === "date") {
    inferredWidget = "date";
  } else if (coreType === "enum") {
    inferredWidget = "select";
    inferredOptions = extractEnumOptions(core);
  } else if (coreType === "union" && core) {
    const unionOpts = extractLiteralUnionOptions(core);

    if (unionOpts) {
      inferredWidget = "select";
      inferredOptions = unionOpts;
    }
  } else if (coreType === "array") {
    const bounds = extractArrayBounds(core);
    inferredMinItems = bounds.minItems;
    inferredMaxItems = bounds.maxItems;
    const elemNode = core.def.element;
    const elemFields = unwrapObjectFields(elemNode);

    if (elemFields) {
      inferredWidget = "array";

      const indexed = Object.entries(elemFields).map(([subKey, subNode], index) => ({
        field: introspectZodField(subKey, subNode),
        index,
      }));

      indexed.sort(
        (a, b) =>
          (a.field.order ?? Number.POSITIVE_INFINITY) -
            (b.field.order ?? Number.POSITIVE_INFINITY) || a.index - b.index,
      );
      inferredItemFields = indexed.map((entry) => entry.field);
    } else if (elemNode) {
      const elemChain = collectWrapperChain(elemNode);
      const elemCore = elemChain[elemChain.length - 1];

      if (elemCore?.def.type === "enum") {
        inferredWidget = "checkbox";
        inferredMultiple = true;
        inferredOptions = extractEnumOptions(elemCore);
      } else if (elemCore?.def.type === "union" && elemCore) {
        const elemUnionOpts = extractLiteralUnionOptions(elemCore);

        if (elemUnionOpts) {
          inferredWidget = "checkbox";
          inferredMultiple = true;
          inferredOptions = elemUnionOpts;
        } else {
          inferredWidget = "combobox";
          inferredMultiple = true;
        }
      } else {
        inferredWidget = "combobox";
        inferredMultiple = true;
      }
    } else {
      inferredWidget = "combobox";
      inferredMultiple = true;
    }
  } else if (coreType === "string") {
    if (core.format === "date") {
      inferredWidget = "date";
    } else if (core.format === "datetime") {
      inferredWidget = "datetime";
    }
  }

  const label = mergedMeta.label ?? mergedMeta.title ?? humanizeFieldName(name);

  return {
    widget: inferredWidget,
    defaultValue: inferredDefaultValue,
    options: inferredOptions,
    min: inferredMin,
    max: inferredMax,
    multiple: inferredMultiple,
    minItems: inferredMinItems,
    maxItems: inferredMaxItems,
    itemFields: inferredItemFields,
    ...mergedMeta,
    name,
    label,
  };
}

/** Resolves ordered form fields via 3-layer precedence: Zod introspection < .meta() < sparse fieldsUI. */
export function resolveSchemaFields<TValues extends SchemaFormValues>(
  schema: z.ZodType,
  fieldsUI?: FieldsUI<TValues>,
): SchemaFormFieldConfig<TValues>[] {
  const objectFields = unwrapObjectFields(schema);
  const indexed: Array<{ field: SchemaFormFieldConfig<TValues>; index: number }> = [];

  const fieldsUiMap = new Map<string, FieldUIConfig<TValues, SchemaFormFieldValue>>(
    fieldsUI ? Object.entries(fieldsUI) : [],
  );

  if (objectFields) {
    let idx = 0;

    for (const [key, fieldNode] of Object.entries(objectFields)) {
      const base = introspectZodField(key, fieldNode);
      const rawOverride = fieldsUiMap.get(key);

      // SAFETY: Widened field config retains runtime values while unifying generic `TValues` keys.
      const cleanOverride = rawOverride
        ? stripUndefinedKeys(rawOverride as FieldUIConfig<SchemaFormValues>)
        : undefined;

      const widgetChanged = Boolean(cleanOverride?.widget && cleanOverride.widget !== base.widget);

      let mergedWidgetProps = widgetChanged
        ? cleanOverride?.widgetProps
        : (cleanOverride?.widgetProps ?? base.widgetProps);

      if (
        !widgetChanged &&
        cleanOverride &&
        isDataRecord(base.widgetProps) &&
        isDataRecord(cleanOverride.widgetProps)
      ) {
        mergedWidgetProps = { ...base.widgetProps, ...cleanOverride.widgetProps };
      }

      const merged: SchemaFormFieldConfig<SchemaFormValues> = cleanOverride
        ? {
            ...base,
            ...cleanOverride,
            widgetProps: mergedWidgetProps,
            name: key,
            label: cleanOverride.label ?? cleanOverride.title ?? base.label,
          }
        : base;

      indexed.push({
        // SAFETY: Field entry came from `schema` whose inferred shape defines `TValues`.
        field: merged as SchemaFormFieldConfig<TValues>,
        index: idx,
      });
      idx += 1;
    }
  } else if (fieldsUI) {
    let idx = 0;

    for (const [key, override] of fieldsUiMap.entries()) {
      if (!override) {
        continue;
      }

      // SAFETY: `fieldsUI` keys belong to `TValues`; stripping undefined keys preserves field metadata.
      const cleanOverride = stripUndefinedKeys(override as FieldUIConfig<SchemaFormValues>);

      const combined: SchemaFormFieldConfig<SchemaFormValues> = {
        ...cleanOverride,
        name: key,
        label: cleanOverride.label ?? cleanOverride.title ?? humanizeFieldName(key),
      };

      indexed.push({
        // SAFETY: Field key comes from iterating `FieldsUI<TValues>`.
        field: combined as SchemaFormFieldConfig<TValues>,
        index: idx,
      });
      idx += 1;
    }
  }

  indexed.sort(
    (a, b) =>
      (a.field.order ?? Number.POSITIVE_INFINITY) - (b.field.order ?? Number.POSITIVE_INFINITY) ||
      a.index - b.index,
  );

  return indexed.map((entry) => entry.field);
}

export function mergeFieldDefaultValues<TValues extends SchemaFormValues>(
  fields: ReadonlyArray<SchemaFormFieldConfig<TValues>>,
  defaultValues?: Partial<TValues>,
): SchemaFormValues {
  const merged: SchemaFormValues = {};

  for (const field of fields) {
    if ("defaultValue" in field && field.defaultValue !== undefined) {
      merged[field.name] = field.defaultValue;
    }
  }

  if (defaultValues) {
    for (const [key, val] of Object.entries(defaultValues)) {
      if (val !== undefined) {
        merged[key] = val;
      }
    }
  }

  return merged;
}

export function validateWithZod(
  schema: z.ZodType | undefined,
  values: SchemaFormValues,
): ZodValidationResult {
  if (!schema) {
    return { valid: true, fieldErrors: {} };
  }

  const parsed = schema.safeParse(values);

  if (parsed.success) {
    return { valid: true, fieldErrors: {} };
  }

  const fieldErrors: Record<string, string> = {};
  let formError: string | undefined;

  for (const issue of parsed.error.issues) {
    if (issue.path.length === 0) {
      if (!formError) {
        formError = issue.message;
      }

      continue;
    }

    const fullPath = issue.path.map(String).join(".");
    const rootKey = String(issue.path[0]);

    if (!fieldErrors[fullPath]) {
      fieldErrors[fullPath] = issue.message;
    }

    if (fullPath !== rootKey && !fieldErrors[rootKey]) {
      fieldErrors[rootKey] = issue.message;
    }
  }

  return { valid: false, fieldErrors, formError };
}

function checkDependencyCondition(
  dep: FieldDependency<SchemaFormValues>,
  depValue: SchemaFormFieldValue,
): boolean {
  switch (dep.condition) {
    case "equals":
      return depValue === dep.value;
    case "notEquals":
      return depValue !== dep.value;
    case "greaterThan":
      return Number(depValue) > Number(dep.value);
    case "lessThan":
      return Number(depValue) < Number(dep.value);
    case "includes":
      return Array.isArray(depValue) && depValue.includes(dep.value);
    case "notIncludes":
      return Array.isArray(depValue) && !depValue.includes(dep.value);
    case "truthy":
      return Boolean(depValue);
    case "falsy":
      return !depValue;
    default:
      return false;
  }
}

function isFieldDependencyObject<TValues>(
  ref: FieldDependencyRef<TValues>,
): ref is FieldDependency<TValues> {
  return typeof ref === "object" && ref !== null && "field" in ref && "action" in ref;
}

export function getDependencyFieldNames<TValues>(field: SchemaFormFieldConfig<TValues>): string[] {
  if (!field.dependencies || field.dependencies.length === 0) {
    return [];
  }

  const names = new Set<string>();

  for (const dep of field.dependencies) {
    if (isString(dep)) {
      names.add(dep);
    } else if (isFieldDependencyObject(dep)) {
      names.add(dep.field);
    }
  }

  return Array.from(names);
}

export function evaluateFieldState<TValues extends SchemaFormValues>(
  field: SchemaFormFieldConfig<TValues>,
  values: TValues,
  requiredFields: Set<string>,
): EvaluatedFieldState<TValues> {
  const recordValues: SchemaFormValues = values;

  let isHidden = isFunction(field.hidden) ? Boolean(field.hidden(values)) : Boolean(field.hidden);

  let isDisabled = isFunction(field.disabled)
    ? Boolean(field.disabled(values))
    : Boolean(field.disabled);

  if (field.dependencies && field.dependencies.length > 0) {
    for (const dep of field.dependencies) {
      if (!isFieldDependencyObject(dep)) {
        continue;
      }

      const depValue = recordValues[dep.field];

      // SAFETY: `dep.field` is a key of `TValues`, matching `SchemaFormValues` indexing.
      if (checkDependencyCondition(dep as FieldDependency<SchemaFormValues>, depValue)) {
        switch (dep.action) {
          case "show":
            isHidden = false;
            break;
          case "hide":
            isHidden = true;
            break;
          case "enable":
            isDisabled = false;
            break;
          case "disable":
            isDisabled = true;
            break;
          default:
            break;
        }
      }
    }
  }

  const validatorRequired = isZodSchema(field.validator)
    ? isZodNodeRequired(field.validator)
    : false;

  const isRequired = field.required ?? (requiredFields.has(field.name) || validatorRequired);

  return {
    config: field,
    hidden: isHidden,
    disabled: isDisabled,
    required: isRequired,
  };
}

export function buildSubmissionPayload<TValues extends SchemaFormValues>(
  fields: ReadonlyArray<SchemaFormFieldConfig<TValues>>,
  values: TValues,
  requiredFields: Set<string>,
  preserveHiddenDefault: boolean,
): SubmissionPayloadResult<TValues> {
  const payload: SchemaFormValues = { ...values };
  const hiddenFieldNames = new Set<string>();
  const visibleFieldConfigs: SchemaFormFieldConfig<TValues>[] = [];

  for (const field of fields) {
    const state = evaluateFieldState(field, values, requiredFields);

    if (state.hidden) {
      hiddenFieldNames.add(field.name);
      const shouldPreserve = field.preserveValueWhenHidden ?? preserveHiddenDefault;

      if (!shouldPreserve) {
        delete payload[field.name];
      }

      continue;
    }

    if (field.normalize && field.name in payload) {
      payload[field.name] = field.normalize(payload[field.name]);
    }

    visibleFieldConfigs.push(field);
  }

  return { payload, hiddenFieldNames, visibleFieldConfigs };
}

export function shallowChangedKeys(prev: SchemaFormValues, next: SchemaFormValues): string[] {
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
  const changed: string[] = [];

  for (const key of keys) {
    if (!Object.is(prev[key], next[key])) {
      changed.push(key);
    }
  }

  return changed;
}
