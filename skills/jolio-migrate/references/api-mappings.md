# shadcn / Radix / Sonner / Vaul → Jolio API Mappings

Exact breaking deltas when migrating existing shadcn/Radix-era code to `@jolio` (`@base-ui/react`). When a prop is not listed here, inspect the installed Jolio source or `node_modules/@base-ui/react/**/*.d.ts` instead of guessing.

## 1. Custom Triggers (`asChild` → `render`)

Radix `asChild` is replaced by Base UI `render`. Avoid nesting interactive elements.

```tsx
// Before (Radix)
<DialogTrigger asChild>
  <Button variant="outline">Open</Button>
</DialogTrigger>

// After (Jolio / Base UI)
<DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
```

Applies to `DialogTrigger`, `DialogClose`, `SheetTrigger`, `SheetClose`, `AlertDialogTrigger`, `PopoverTrigger`, `TooltipTrigger`, `DropdownMenuTrigger`, `SelectPrimitive.Icon`, and `Badge`.

## 2. Value & Callback Deltas

| Component                      | Legacy                                                              | Jolio (Base UI)                                                                                              |
| :----------------------------- | :------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------- |
| `Select`, `RadioGroup`, `Tabs` | `onValueChange={(v) => ...}` (string)                               | `onValueChange={(v, eventDetails) => ...}`; shorthand `Select` supports typed primitives and `null` on clear |
| `Switch`, `Checkbox`           | `onCheckedChange={(checked) => ...}` (`boolean \| "indeterminate"`) | `onCheckedChange={(checked, eventDetails) => ...}` (`boolean`; use `indeterminate` prop on `Checkbox`)       |
| `CheckboxGroup`                | Manual array state around `Checkbox`                                | Native `CheckboxGroup` with `value` / `onValueChange` and optional `options` + `showCheckAll`                |
| `Direction`                    | `dir="rtl"`                                                         | `direction="rtl"`                                                                                            |

## 3. Overlays & Toasts

| Source                             | Target                                     | Key Delta                                                                                                                                                                                                                |
| :--------------------------------- | :----------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `vaul` `Drawer`                    | `@jolio/drawer`                            | Built on Base UI Drawer; uses `swipeDirection` (`"down" \| "up" \| "left" \| "right"`) and `snapPoints`                                                                                                                  |
| `sonner` `toast.success(msg)`      | `@jolio/toast`                             | Wrap subtree in `<Toaster>{children}</Toaster>`; call `toast.add({ title, description, type: "success" })` (`"success" \| "info" \| "warning" \| "error" \| "loading"`). For isolated trees, use `createToastManager()`. |
| `Dialog` / `Sheet` / `AlertDialog` | `@jolio/dialog` / `sheet` / `alert-dialog` | Keep `*Title` present (`sr-only` if hidden). Close buttons use `Button variant="plain"` + `useAnimatedIcon`.                                                                                                             |
| `Tooltip`                          | `@jolio/tooltip`                           | Uses `delay` (ms) instead of `delayDuration`; `TooltipContent` supports `positionerClassName`.                                                                                                                           |

## 4. High-Value Jolio Upgrades

Take advantage of built-in props instead of preserving workaround code:

- **`Button`**: use `loading`, `loadingIcon`, `loadingText`, `loadingPlacement` instead of manual `<Loader2 className="animate-spin" /> + disabled`. Use `variant="control"` for form picker triggers and `variant="plain"` for overlay close buttons.
- **`Input`**: use built-in `clearable`, `onClear`, and `passwordToggle` instead of custom wrapper divs.
- **`Checkbox`**: use built-in `label` prop for accessible click-to-toggle labels.
- **Dual-mode selectors**: `Select`, `Combobox`, `RadioGroup`, and `CheckboxGroup` accept either compound JSX or data-driven `options` / `loadOptions` + `fieldNames` + `renderOption` / `renderTag`.
- **`Command`**: `CommandInput` and `CommandItem` accept an `icon` render function receiving `useAnimatedIcon` `iconProps`.
