"use client";

import type * as React from "react";
import { Switch as SwitchPrimitive } from "@animate-ui/react/primitives/base-ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

/** Props accepted by the Jolio {@link Switch} component. */
export type SwitchProps = SwitchPrimitive.Root.Props & {
  size?: "sm" | "default";
  /** Renders a loading indicator inside the thumb, disables interaction, and marks `aria-busy="true"`. */
  loading?: boolean;
  /** Custom loading indicator node; defaults to `<Spinner />`. */
  loadingIcon?: React.ReactNode;
};

function Switch({
  className,
  size = "default",
  loading = false,
  loadingIcon,
  disabled,
  ...props
}: SwitchProps) {
  const resolvedLoadingIcon = loadingIcon ?? (
    <Spinner
      aria-hidden="true"
      role={undefined}
      className="text-muted-foreground group-data-[size=default]/switch:size-2.5 group-data-[size=sm]/switch:size-2 dark:group-data-checked/switch:text-primary dark:group-data-unchecked/switch:text-background"
    />
  );

  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      data-loading={loading ? "true" : undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-[loading=true]:opacity-75",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none inline-flex items-center justify-center rounded-full bg-background ring-0 group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"
      >
        {loading ? resolvedLoadingIcon : null}
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  );
}

export { Switch };
