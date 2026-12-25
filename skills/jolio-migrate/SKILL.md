---
name: jolio-migrate
description: Migrate existing React UI components (shadcn/Radix, Sonner, Vaul, Ant Design, MUI, or custom wrappers) to @jolio registry components progressively or project-wide while preserving customizations and build health (组件迁移、替换为 Jolio).
---

# Migrate to Jolio UI

Migrate existing UI wrappers and consumer call sites to `@jolio` (`@base-ui/react`, `@animate-ui/react`, `motion`) while keeping the app buildable at every step.

## 1. Preflight (always)

1. Detect the package manager from lockfile / `packageManager` and use it consistently.
2. Inspect styling setup:
   - **Tailwind v4**: keep brand tokens in host `:root` / `.dark` / `@theme inline`.
   - **UnoCSS**: ensure `presetWind4()`, `unocss-preset-animations`, and `unocss-preset-shadcn` are configured plus an empty `tailwind.config.ts` anchor for `shadcn` CLI.
   - Never edit generated `@jolio` component `.tsx` or `.module.css` files to force host theme colors.
3. Require a clean git tree (work on a branch) and run baseline typecheck/build so pre-existing failures are recorded before edits.
4. Scan existing UI imports (`@radix-ui/*`, `radix-ui`, `sonner`, `vaul`, `antd`, `@mui/*`, custom `@/components/ui/*`).
5. Register `"@jolio": "https://jolio.jsonlee12138.com/r/{name}.json"` in `components.json` and wrap the app root once with `AnimateUIProvider` + `ReducedMotionConfig` (plus `<Toaster>` when migrating toasts).

## 2. Migration Strategy

- **Progressive / Strangler-Fig (default)** unless whole-project migration is explicitly requested:
  - Migrate bottom-up in dependency order: leaf primitives (`button`, `input`, `label`, `field`, `badge`, `tag`) → composites (`select`, `combobox`, `dialog`, `sheet`, `table`) → feature/business modules.
  - Typecheck and commit per component or vertical slice so the build stays green.
- **Preserve real customizations**:
  - Before replacing an existing wrapper, diff/audit custom business props, variants, and behavior. Replay them cleanly or keep a thin wrapper around the Jolio component.
  - **Never** run bulk `shadcn add --all --overwrite` over customized components.
- **Collapse boilerplate into Jolio CMS/AI tiers**:
  - When migrating hand-rolled CRUD tables, filter bars, modal open/close state machines, Zod forms, or chat logs, propose replacing them with `ProTable`, `SearchForm`, `ProModal`/`useModal`/`useConfirm`, `SchemaForm`, `RowActionBar`, `ProDescriptions`, `FileUpload`, `TreeSelect`, or `@jolio` AI primitives instead of 1:1 porting legacy glue.
- **Load only the matching source playbook**:
  - From shadcn / Radix / Sonner / Vaul → [references/api-mappings.md](./references/api-mappings.md)
  - From Ant Design / MUI / custom UI libraries → [references/source-playbooks.md](./references/source-playbooks.md)

## 3. Hard Guardrails

- **Do not remove old UI dependencies** until `grep` confirms zero remaining imports across the entire codebase.
- **Apply Jolio conventions while migrating call sites**:
  - Base UI `render={<Element />}` instead of Radix `asChild`.
  - Accessible floor: `type="button"` + `aria-label` on icon-only buttons, `aria-hidden="true"` on decorative icons, `*Title` inside overlays.
  - Animated icons (`useAnimatedIcon`): button icons use `initial: true, hover: true`; **refresh/reset/retry icons disable hover (`hover: false`)**; directional arrows, checkmarks, and inline clear/remove `X` icons stay static `lucide-react`.
- **Report honestly**: list skipped files, behavior deltas, manual merges, and pre-existing errors separately from migrated items.

## 4. Verification Checklist

1. `grep` migrated files for leftover legacy imports/props (e.g., `radix-ui`, `asChild`, `sonner`, `vaul`, `antd`, `@mui`).
2. Run the host's typecheck, lint, tests, and production build.
3. Verify key interactive flows (overlays, selects/comboboxes, toasts, icon animations) in dark and light modes.
