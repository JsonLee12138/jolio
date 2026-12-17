"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@animate-ui/react/primitives/base-ui";
import { cn, isNumber, isString } from "@/lib/utils";

import { buttonVariants } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { tagRemoveVariants, tagVariants } from "@/components/ui/tag";
import { ChevronDownIcon, CheckIcon, XIcon } from "lucide-react";

const Combobox = ComboboxPrimitive.Root;

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

function ComboboxTrigger({
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      aria-label={ariaLabel ?? (children ? undefined : "Toggle options")}
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="pointer-events-none size-4" aria-hidden="true" />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({
  className,
  clearIcon,
  onClear,
  onClick,
  tabIndex = 0,
  ariaLabel,
  "aria-label": ariaLabelProp,
  ...props
}: ComboboxPrimitive.Clear.Props & {
  clearIcon?: React.ReactNode;
  onClear?: () => void;
  ariaLabel?: string;
}) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      aria-label={ariaLabelProp ?? ariaLabel ?? "Clear selection"}
      tabIndex={tabIndex}
      className={cn(
        buttonVariants({ variant: "plain", size: "icon-xs" }),
        "size-5 rounded-sm focus-visible:ring-1 [&_svg:not([class*='size-'])]:size-3.5",
        "group-has-[input:disabled]/input-group:hidden group-has-[input[readonly]]/input-group:hidden",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);

        if (
          event.defaultPrevented ||
          props.disabled ||
          event.currentTarget.disabled ||
          event.currentTarget.getAttribute("aria-disabled") === "true" ||
          event.currentTarget.closest("[data-slot=input-group]")?.querySelector("input[readonly]")
        ) {
          return;
        }

        event.stopPropagation();
        onClear?.();
      }}
      {...props}
    >
      {clearIcon ?? <XIcon className="pointer-events-none size-3.5" aria-hidden="true" />}
    </ComboboxPrimitive.Clear>
  );
}

function ComboboxInput({
  className,
  children,
  disabled,
  showTrigger = true,
  clearable,
  showClear = false,
  onClear,
  clearIcon,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean;
  clearable?: boolean;
  showClear?: boolean;
  onClear?: () => void;
  clearIcon?: React.ReactNode;
}) {
  const [isHovered, setIsHovered] = React.useState(false);
  const isClearable = Boolean(clearable ?? showClear);
  const disabledProps = disabled !== undefined ? { disabled } : {};

  return (
    <InputGroup
      data-hovered={showTrigger && isClearable && isHovered ? "true" : undefined}
      onPointerEnter={
        showTrigger && isClearable
          ? (event) => {
              if (event.pointerType !== "touch") {
                setIsHovered(true);
              }
            }
          : undefined
      }
      onPointerLeave={
        showTrigger && isClearable
          ? () => {
              setIsHovered(false);
            }
          : undefined
      }
      className={cn("w-auto", className)}
    >
      <ComboboxPrimitive.Input render={<InputGroupInput />} {...disabledProps} {...props} />
      <InputGroupAddon align="inline-end">
        {showTrigger && isClearable ? (
          <div className="relative inline-flex size-5 shrink-0 items-center justify-center">
            <InputGroupButton
              size="icon-xs"
              variant="plain"
              render={<ComboboxTrigger />}
              data-slot="input-group-button"
              className="size-5 rounded-sm transition-opacity group-has-[input:not(:disabled):not([readonly])]/input-group:group-has-data-[slot=combobox-clear]/input-group:group-hover/input-group:pointer-events-none group-has-[input:not(:disabled):not([readonly])]/input-group:group-has-data-[slot=combobox-clear]/input-group:group-hover/input-group:opacity-0 group-has-[input:not(:disabled):not([readonly])]/input-group:group-has-data-[slot=combobox-clear]/input-group:group-focus-within/input-group:pointer-events-none group-has-[input:not(:disabled):not([readonly])]/input-group:group-has-data-[slot=combobox-clear]/input-group:group-focus-within/input-group:opacity-0 group-has-[input:not(:disabled):not([readonly])]/input-group:group-has-data-[slot=combobox-clear]/input-group:group-data-[hovered=true]/input-group:pointer-events-none group-has-[input:not(:disabled):not([readonly])]/input-group:group-has-data-[slot=combobox-clear]/input-group:group-data-[hovered=true]/input-group:opacity-0 group-has-[input:not(:disabled):not([readonly])]/input-group:group-has-data-[slot=combobox-clear]/input-group:[@media(hover:none)]:pointer-events-none group-has-[input:not(:disabled):not([readonly])]/input-group:group-has-data-[slot=combobox-clear]/input-group:[@media(hover:none)]:opacity-0 data-pressed:bg-transparent"
              {...disabledProps}
            />
            <ComboboxClear
              {...disabledProps}
              onClear={onClear}
              clearIcon={clearIcon}
              className="pointer-events-none absolute inset-0 opacity-0 group-hover/input-group:pointer-events-auto group-hover/input-group:opacity-100 group-focus-within/input-group:pointer-events-auto group-focus-within/input-group:opacity-100 group-data-[hovered=true]/input-group:pointer-events-auto group-data-[hovered=true]/input-group:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100"
            />
          </div>
        ) : (
          <>
            {showTrigger && (
              <InputGroupButton
                size="icon-xs"
                variant="plain"
                render={<ComboboxTrigger />}
                data-slot="input-group-button"
                className="size-5 rounded-sm data-pressed:bg-transparent"
                {...disabledProps}
              />
            )}
            {isClearable && (
              <ComboboxClear {...disabledProps} onClear={onClear} clearIcon={clearIcon} />
            )}
          </>
        )}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn(
            "group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 data-[chips=true]:min-w-(--anchor-width) *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none",
            className,
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden max-h-[min(calc(--spacing(72)---spacing(9)),calc(var(--available-height)---spacing(9)))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxItem({ className, children, ...props }: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group data-slot="combobox-group" className={cn(className)} {...props} />
  );
}

function ComboboxLabel({ className, ...props }: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />;
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full justify-center py-2 text-center text-sm text-muted-foreground group-data-empty/combobox-content:flex",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxSeparator({ className, ...props }: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> & ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={cn(
        "flex min-h-8 flex-wrap items-center gap-1 rounded-lg border border-input bg-transparent bg-clip-padding px-2.5 py-1 text-sm transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 has-data-[slot=combobox-chip]:px-1 dark:bg-input/30 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  onPointerEnter,
  onPointerLeave,
  render,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean;
}) {
  const [isHovered, setIsHovered] = React.useState(false);

  const removeLabel =
    isString(children) || isNumber(children) ? `Remove ${children}` : "Remove item";

  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      data-hovered={isHovered ? "true" : undefined}
      render={
        render ??
        (({ "aria-readonly": chipAriaReadOnly, ...chipProps }) => (
          <div {...chipProps} data-readonly={chipAriaReadOnly ? "true" : undefined} />
        ))
      }
      onPointerEnter={(event) => {
        onPointerEnter?.(event);

        if (event.pointerType !== "touch") {
          setIsHovered(true);
        }
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setIsHovered(false);
      }}
      className={cn(
        tagVariants({ variant: "default", size: "sm" }),
        "group/combobox-chip",
        className,
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          aria-label={removeLabel}
          className={tagRemoveVariants({ variant: "default" })}
          data-slot="combobox-chip-remove"
        >
          <XIcon className="pointer-events-none size-3" aria-hidden="true" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  );
}

function ComboboxChipsInput({ className, ...props }: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 outline-none", className)}
      {...props}
    />
  );
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null);
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
};
