# Jolio UI

[![Live Docs & Registry](https://img.shields.io/badge/Docs-%20jolio.jsonlee12138.com-171717?style=flat-square)](https://jolio.jsonlee12138.com)
[![CI](https://img.shields.io/github/actions/workflow/status/JsonLee12138/jolio/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/JsonLee12138/jolio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square)](https://react.dev)
[![Base UI](https://img.shields.io/badge/Primitives-Base%20UI-171717?style=flat-square)](https://base-ui.com)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-38bdf8?style=flat-square)](https://tailwindcss.com)

English | [简体中文](./README.zh.md)

**Jolio** (`@jolio`) is an open-source, source-distributed React 19 UI component registry built on **Base UI** (`@base-ui/react`), **Animate UI** (`@animate-ui/react` + `motion`), **Tailwind CSS v4**, and the **shadcn Registry** specification.

Instead of shipping opaque bundled packages, Jolio serves clean, unbundled TypeScript/TSX source files directly from static JSON endpoints (`/r/*.json`) so you own every component in your codebase.

- **Live Storybook & Registry:** [https://jolio.jsonlee12138.com](https://jolio.jsonlee12138.com)
- **Registry Manifest:** [https://jolio.jsonlee12138.com/r/registry.json](https://jolio.jsonlee12138.com/r/registry.json)
- **GitHub Repository:** [https://github.com/JsonLee12138/jolio](https://github.com/JsonLee12138/jolio)

---

## Features

- **Grouped `base-nova` Catalog** — 62 base UI primitives (`@/components/ui/*`), 8 AI & code components (`@/components/ai/*`), and 8 CMS business components (`@/components/cms/*`) built on `@base-ui/react`.
- **Physics-Driven Motion** — Built-in `@animate-ui/react` and `motion` enter/exit transitions with global `AnimateUIProvider` and `ReducedMotionConfig` (`prefers-reduced-motion`).
- **Tailwind CSS v4 Native** — `@theme inline` design tokens with `neutral` `#171717` primary palette and `.dark` support.
- **Pure shadcn Registry Distribution** — Install individual items via `shadcn` CLI; all `@jolio/*` cross-component dependencies and npm packages resolve automatically.
- **Accessibility & E2E Tested** — Documented in Storybook 10 with `addon-a11y` (`axe-core`) and verified with Playwright in Chromium.

---

## Quick Start

### 1. Register `@jolio` in `components.json`

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "style": "base-nova",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/globals.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {
    "@jolio": "https://jolio.jsonlee12138.com/r/{name}.json"
  }
}
```

### 2. Install Components

```bash
pnpm dlx shadcn@latest add @jolio/button @jolio/dialog @jolio/accordion
```

To install the Jolio Tailwind v4 theme tokens (`globals.css`):

```bash
pnpm dlx shadcn@latest add @jolio/theme
```

### 3. Wrap Your App Root

```tsx
import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AnimateUIProvider tempo={1}>
      <ReducedMotionConfig>{children}</ReducedMotionConfig>
    </AnimateUIProvider>
  );
}
```

---

## Agent Skills

Jolio ships three lean Agent Skills under `skills/` for AI coding agents (works with `npx`, `pnpm dlx`, or `bunx`):

```bash
# List available skills
npx skills add JsonLee12138/jolio --list

# Install the core usage skill (recommended)
npx skills add JsonLee12138/jolio --skill jolio

# Optional: migration helper & project rule injector
npx skills add JsonLee12138/jolio --skill jolio-migrate
npx skills add JsonLee12138/jolio --skill jolio-rules
```

| Skill                                              | Status      | Purpose                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`jolio`](./skills/jolio/SKILL.md)                 | Recommended | Installing & using `@jolio` UI/CMS/AI components, component selection guardrails, `useAnimatedIcon` rules (initial + button hover; no hover animation on refresh/reset/retry), Tailwind v4 / UnoCSS theming (with empty `tailwind.config.ts` CLI anchor), and safe source upgrades via `shadcn add --diff`. |
| [`jolio-migrate`](./skills/jolio-migrate/SKILL.md) | Optional    | Progressive strangler-fig migration from shadcn/Radix, Sonner, Vaul, Ant Design, MUI, or custom wrappers to `@jolio` while preserving customizations.                                                                                                                                                       |
| [`jolio-rules`](./skills/jolio-rules/SKILL.md)     | Optional    | Idempotently writes, updates, or removes a minimal `<!-- jolio:start -->` ... `<!-- jolio:end -->` routing block in `AGENTS.md`, `CLAUDE.md`, `.cursor/rules`, or `.agents/rules`.                                                                                                                          |

Invoke `jolio` when building, theming, or upgrading UI, `jolio-migrate` when replacing legacy components, and `jolio-rules` once if you want persistent routing rules in your project.

---

## Component Catalog

### UI (Base Components — 62, installed to `@/components/ui/*`)

| Category                | Count | Components                                                                                                                                                                                                                    |
| ----------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **General & Layout**    | 10    | `Accordion`, `AspectRatio`, `Button`, `ButtonGroup`, `Card`, `Collapsible`, `Direction`, `Resizable`, `ScrollArea`, `Separator`                                                                                               |
| **Forms & Inputs**      | 18    | `Checkbox`, `CheckboxGroup`, `Combobox`, `DatePicker`, `DateTimePicker`, `Field`, `Input`, `InputGroup`, `InputOTP`, `Label`, `NativeSelect`, `RadioGroup`, `Select`, `Slider`, `Switch`, `Textarea`, `Toggle`, `ToggleGroup` |
| **Feedback & Overlays** | 12    | `Alert`, `AlertDialog`, `Dialog`, `Drawer`, `HoverCard`, `Popover`, `Progress`, `Sheet`, `Skeleton`, `Spinner`, `Toast`, `Tooltip`                                                                                            |
| **Navigation & Menus**  | 9     | `Breadcrumb`, `Command`, `ContextMenu`, `DropdownMenu`, `Menubar`, `NavigationMenu`, `Pagination`, `Sidebar`, `Tabs`                                                                                                          |
| **Data Display**        | 13    | `Avatar`, `Badge`, `Calendar`, `Carousel`, `Chart`, `DataTable`, `Empty`, `Item`, `Kbd`, `Table`, `Tag`, `Tree`, `Typography`                                                                                                 |

### AI Components (8, installed to `@/components/ai/*`)

| Category             | Count | Components                                                                                            |
| -------------------- | ----- | ----------------------------------------------------------------------------------------------------- |
| **AI & Code Blocks** | 8     | `Attachment`, `Bubble`, `CodeBlock`, `Marker`, `Message`, `MessageScroller`, `Questionnaire`, `Trace` |

### CMS Components (8, installed to `@/components/cms/*`)

| Category              | Count | Components                                                                                                        |
| --------------------- | ----- | ----------------------------------------------------------------------------------------------------------------- |
| **CMS Business Flow** | 8     | `FileUpload`, `ProDescriptions`, `ProModal`, `ProTable`, `RowActionBar`, `SchemaForm`, `SearchForm`, `TreeSelect` |

### Hooks (`Hooks/*` in Storybook)

- **Modal & Confirm**: `useModal` (`beforeOpen`, `afterOpen`, `afterClose`), `useConfirm`
- **Forms**: `useSchemaForm` (Zod v4 + `fieldsUI` + `fieldMeta`)
- **Tables**: `useProTableQuery`, `useColumnSettings` (`LocalStorageColumnSettingStore`)
- **Action Bar & Utilities**: `useRowActionBar`, `useIsMobile`, `useHighlightedCode`, `useComboboxAnchor`

Plus `theme` (`registry:style`), `utils` / `date` / `highlighter` / `options` (`registry:lib`), and `use-mobile` / `use-highlighted-code` (`registry:hook`).

---

## Local Development

```bash
# Install dependencies
pnpm install

# Start Storybook dev server (http://localhost:6006)
pnpm dev

# Sync registry.json, build /r/*.json endpoints, and build storybook-static
pnpm run build

# Typecheck
pnpm run typecheck

# Run Playwright E2E suite (requires built storybook-static)
pnpm run test:e2e
```

---

## Contributing

Contributions are welcome! Please ensure `pnpm run typecheck`, `pnpm run build`, and `pnpm run test:e2e` pass before opening a pull request.

## License

[MIT](./LICENSE) © 2026 [JsonLee12138](https://github.com/JsonLee12138)
