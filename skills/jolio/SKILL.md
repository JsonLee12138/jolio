---
name: jolio
description: Install, use, theme (Tailwind v4 or UnoCSS), pick UI/CMS/AI components, wire useAnimatedIcon animations, and safely upgrade @jolio registry components in React 19 apps. Triggers on Jolio UI usage, component choice, animated icons, theme config, and upgrades (组件选择、主题配置、动态图标、版本升级).
---

# Jolio UI

`@jolio` is a source-distributed React 19 registry built on `@base-ui/react`, `@animate-ui/react`, `motion`, and Tailwind CSS v4 tokens.

## 1. Setup & CLI

- Add the registry to `components.json`:
  ```json
  {
    "style": "base-nova",
    "registries": {
      "@jolio": "https://jolio.jsonlee12138.com/r/{name}.json"
    }
  }
  ```
- Install items with the host project's package runner (`pnpm dlx`, `npx`, or `bunx --bun`):
  ```bash
  pnpm dlx shadcn@latest add @jolio/button @jolio/dialog
  ```
- Check the live manifest (`https://jolio.jsonlee12138.com/r/registry.json`) for current slugs and dependencies before guessing names.
- Wrap the app root once with `AnimateUIProvider` (`@animate-ui/react/provider`) and `ReducedMotionConfig` (`@animate-ui/react/utils/motion`). When using toasts, wrap the subtree with `<Toaster>` (`@/components/ui/toast`).

## 2. Theme & Styling Guardrails

- **Customize themes only in config, never in component CSS**: define palette, radius, and `.dark` overrides in Tailwind theme CSS (`@theme inline` / `:root` / `.dark`) or `uno.config.*` (`presetShadcn(...)` / `theme`). Never edit generated `.tsx` or `.module.css` files to restyle theme tokens—doing so causes merge conflicts on upgrades.
- **`@jolio/theme` is optional**: components work against any host semantic CSS variables across Tailwind v4 and UnoCSS `presetWind4`.
- **UnoCSS projects keep an empty Tailwind config anchor**: enable `presetWind4()`, `unocss-preset-animations`, and `unocss-preset-shadcn`, and keep an empty `tailwind.config.ts` (`export default {}`, ignored in `knip.json` if present) purely so the `shadcn` CLI detects Tailwind and installs `@jolio/*` cleanly.

Full setup snippets: [references/theming.md](./references/theming.md).

## 3. Component Selection Guardrails

Choose the simplest container and control that match the user's real task and context dependency—avoid hand-rolled `div` clones when a Jolio primitive or business composite fits:

- **Pick the right tier**: reach for `ui` primitives for layout and controls, `cms` composites (`ProTable`, `SchemaForm`, `SearchForm`, `ProModal`, `ProDescriptions`, `RowActionBar`, `FileUpload`, `TreeSelect`) for admin CRUD flows, and `ai` composites (`MessageScroller`, `Message`, `Bubble`, `Trace`, `Attachment`, `Marker`, `CodeBlock`, `Questionnaire`) for chat interfaces.
- **Overlay 3-question lens**:
  - Background list context **not** needed (create, import, focused config) → `Dialog` / `ProModal(variant="dialog")`.
  - Irreversible high-risk confirmation **only** → `AlertDialog` / `useConfirm` (execute reversible actions immediately + Toast).
  - Background list context **needed** across edits → `Sheet` / `ProModal(variant="sheet")`.
  - Mobile swipe/snap overlay → `Drawer`.
  - Light non-blocking controls or quick previews → `Popover` / `HoverCard`.
- **Controls & choices**: instant effect → `Switch`; deferred submit or multi-select → `Checkbox` / `CheckboxGroup`; 2–4 compact choices → `ToggleGroup` or `RadioGroup(optionType="button")`; 5–8 → `Select`; >8 or searchable → `Combobox`; hierarchical → `TreeSelect`; read-only entity summary → `ProDescriptions` (never disabled inputs).
- **Button variants & loading**: primary CTA → `default`; bordered action trigger → `outline`; form picker trigger → `control`; overlay close / subtle icon trigger → `plain`; loading state → built-in `loading`, `loadingText`, and `loadingPlacement` (do not swap children manually).

Decision tables and registry slug map: [references/component-selection.md](./references/component-selection.md).

## 4. Animated Icon Guardrails (`useAnimatedIcon`)

- **Most animated icons**: use `useAnimatedIcon()` (`@/hooks/use-animated-icon`) with `@animateicons/react/lucide`. It defaults to `{ initial: true, hover: true }` using a shared singleton `IntersectionObserver` for viewport-entry playback.
- **Button icons**: enable both initial and hover (`{ initial: true, hover: true }`), spread `triggerProps` (or `getTriggerProps(...)` to chain `ref`/`onClick`/`onMouseEnter`/`onMouseLeave`) onto the parent button/trigger, spread `iconProps` onto the icon, and pass `enabled: !(disabled || loading)`.
- **Never hover-animate refresh, reset, or retry icons (`hover: false`)**: hovering must not imply the action already executed. Use `{ initial: true, hover: false, click: true }` for reset/retry click confirmation, and `{ initial: false, hover: false, enabled: !loading }` plus `Button loading` with CSS `animate-spin` (`isAnimated={false}`) for refresh.
- **Static icons & exceptions**: keep chevrons, sort/pagination/carousel arrows, checkmarks, status/alert icons, inline input clear `X`, and `Tag` remove `X` as static `lucide-react`. Prefer `@/lib/animated-icons` `PlusIcon` (stroke-draw) over `@animateicons/react`'s rotating `PlusIcon`. Set `initial: false` on non-distracting or repeated triggers (`Toast` close, password toggle, repeated table/array row actions).

Scenario matrix and minimal wiring example: [references/animated-icons.md](./references/animated-icons.md).

## 5. Upgrading Installed Jolio Components

Because `@jolio` distributes source files, upgrade through `<runner> shadcn@latest add @jolio/<item> --dry-run` and `--diff` (never blind-overwrite customized files), sync companion `.module.css`/`.module.css.d.ts` files and new transitive `@jolio/*` dependencies, and verify with typecheck/build.

Step-by-step upgrade workflow: [references/upgrade.md](./references/upgrade.md).

## 6. Base UI & A11y Floor

- Use Base UI `render={<Button ... />}` for custom triggers—never Radix `asChild`.
- Prefer data-driven `options` / `loadOptions` shorthand on `Select`, `Combobox`, `RadioGroup`, and `CheckboxGroup` when rendering dynamic lists.
- Give every icon-only button `type="button"` and a non-empty `aria-label`; mark decorative icons `aria-hidden="true"`.
- Always include `*Title` inside `Dialog`, `Sheet`, `AlertDialog`, and `Drawer` (`sr-only` if visually hidden).
- Use semantic tokens (`bg-background`, `text-muted-foreground`, `border-border`) and `gap-*` instead of raw colors or `space-y-*`.
