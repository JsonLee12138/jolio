"use client";

import type {
  DefineWidgetOptions,
  SchemaFormFieldValue,
  WidgetComponent,
  WidgetExtraProps,
} from "./types";

/** Creates a typed SchemaForm widget adapter preserving field value and `widgetProps` ergonomics. */
export function defineWidget<
  TValue extends SchemaFormFieldValue = SchemaFormFieldValue,
  TExtraProps extends WidgetExtraProps = WidgetExtraProps,
>(options: DefineWidgetOptions<TValue, TExtraProps>): WidgetComponent {
  const WidgetAdapter: WidgetComponent = (rawProps) => {
    // SAFETY: Registered widget's schema constrains `rawProps.value` to `TValue`.
    const typedValue = rawProps.value as TValue;
    // SAFETY: Field `widgetProps` conforms to the registered widget's `TExtraProps`.
    const typedWidgetProps = rawProps.widgetProps as TExtraProps | undefined;

    return options.render({
      ...rawProps,
      value: typedValue,
      widgetProps: typedWidgetProps,
      onChange: (nextValue: TValue) => {
        rawProps.onChange(nextValue);
      },
    });
  };

  if (options.labelMode) {
    WidgetAdapter.labelMode = options.labelMode;
  }

  if (options.displayName) {
    WidgetAdapter.displayName = options.displayName;
  }

  return WidgetAdapter;
}
