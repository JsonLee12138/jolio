# Animated Icons (`useAnimatedIcon`)

Jolio orchestrates `@animateicons/react` icons with `useAnimatedIcon` (`@/hooks/use-animated-icon`), which shares one module-level `IntersectionObserver` (`threshold: 0.2`) for viewport-entry playback—zero extra wrapper DOM nodes.

Defaults: `{ initial: true, hover: true, click: false, enabled: true }`.

## 1. Scenario Matrix

| Scenario                                                                  | `useAnimatedIcon` Options                                           | Notes                                                                                                                                                                          |
| :------------------------------------------------------------------------ | :------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Standard button, toolbar tool, sidebar trigger, command item, date picker | `{ initial: true, hover: true, enabled: !(disabled \|\| loading) }` | Default pattern: viewport-entry + parent hover                                                                                                                                 |
| Overlay close button (`Dialog`, `Sheet`, `ProModal`)                      | `{ initial: true, hover: true }`                                    | Pairs with `Button variant="plain" size="icon-sm"`                                                                                                                             |
| **Refresh button**                                                        | `{ initial: false, hover: false, enabled: !loading }`               | **No hover animation** (avoid implying refresh already ran); show `RefreshCwIcon isAnimated={false} className="size-4 animate-spin"` inside `Button loadingIcon` while loading |
| **Reset / Retry button**                                                  | `{ initial: true, hover: false, click: true, enabled: !disabled }`  | **No hover animation**; plays on mount and confirms click                                                                                                                      |
| `Toast` close button                                                      | `{ initial: false, hover: true }`                                   | Do not steal focus from notification text                                                                                                                                      |
| `Input` password toggle                                                   | `{ initial: false, hover: true, click: true, enabled: !disabled }`  | Feedback on hover/click only                                                                                                                                                   |
| Repeated table row / array row actions                                    | `{ initial: false, hover: true, enabled: !disabled }`               | Avoids dozens of icons animating simultaneously on scroll                                                                                                                      |
| Imperative/controlled playback (e.g. copy → check)                        | `{ initial: true, hover: false, animating: copied }`                | Transitions `false -> true` call `start()`, `true -> false` call `stop()`                                                                                                      |

## 2. Keep Static `lucide-react`

Do **not** animate these—motion adds noise or breaks spatial meaning:

- Expand/collapse/dropdown chevrons
- Pagination, calendar-grid, table-sort, and carousel arrows
- Checkmarks and indeterminate minus indicators
- Status, alert, empty-state, and purely decorative icons
- Inline input clear `X` and `Tag` remove `X` buttons

For animated `+` buttons, import `PlusIcon` from `@/lib/animated-icons` (sequential stroke-draw) instead of `@animateicons/react`'s rotating `PlusIcon` (which reads like closing `X`).

## 3. Minimal Wiring Example

```tsx
import { RefreshCwIcon, SearchIcon } from "@animateicons/react/lucide";
import { Button } from "@/components/ui/button";
import { useAnimatedIcon } from "@/hooks/use-animated-icon";

function ToolbarActions({ loading, onSearch, onRefresh }: Props) {
  const searchIcon = useAnimatedIcon({ enabled: !loading });
  const refreshIcon = useAnimatedIcon({ initial: false, hover: false, enabled: !loading });

  return (
    <div className="flex items-center gap-2">
      <Button {...searchIcon.getTriggerProps({ onClick: onSearch })}>
        <SearchIcon {...searchIcon.iconProps} data-icon="inline-start" size={16} />
        Search
      </Button>
      <Button
        variant="outline"
        size="icon-sm"
        loading={loading}
        loadingIcon={
          <RefreshCwIcon
            isAnimated={false}
            className="size-4 animate-spin"
            size={16}
            aria-hidden="true"
          />
        }
        aria-label="Refresh"
        {...refreshIcon.getTriggerProps({ onClick: onRefresh })}
      >
        <RefreshCwIcon {...refreshIcon.iconProps} size={16} />
      </Button>
    </div>
  );
}
```

`iconProps` sets `data-slot="animated-icon"`, `data-animated-hover`, `aria-hidden="true"`, and `isAnimated`. `Button variant="plain"` reads `data-animated-hover="true"` to suppress redundant hover color shifts when the icon itself animates, while keeping hover color feedback when `hover: false`.
