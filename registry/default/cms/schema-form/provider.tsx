"use client";

import * as React from "react";
import type { SchemaFormConfig } from "./types";

const SchemaFormConfigContext = React.createContext<SchemaFormConfig>({});

interface SchemaFormProviderProps {
  config: SchemaFormConfig;
  children: React.ReactNode;
}

export function SchemaFormProvider({ config, children }: SchemaFormProviderProps) {
  const parent = React.useContext(SchemaFormConfigContext);

  const merged = React.useMemo<SchemaFormConfig>(
    () => ({
      ...parent,
      ...config,
      widgets:
        parent.widgets || config.widgets ? { ...parent.widgets, ...config.widgets } : undefined,
    }),
    [parent, config],
  );

  return (
    <SchemaFormConfigContext.Provider value={merged}>{children}</SchemaFormConfigContext.Provider>
  );
}

export function useSchemaFormConfig(): SchemaFormConfig {
  return React.useContext(SchemaFormConfigContext);
}
