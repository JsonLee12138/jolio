# Jolio UI

[![Live Docs & Registry](https://img.shields.io/badge/Docs-%20jolio.jsonlee12138.com-171717?style=flat-square)](https://jolio.jsonlee12138.com)
[![CI](https://img.shields.io/github/actions/workflow/status/JsonLee12138/jolio/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/JsonLee12138/jolio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](./LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square)](https://react.dev)
[![Base UI](https://img.shields.io/badge/Primitives-Base%20UI-171717?style=flat-square)](https://base-ui.com)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-38bdf8?style=flat-square)](https://tailwindcss.com)

[English](./README.md) | 简体中文

**Jolio**（`@jolio`）是一套开源的源码分发式 React 19 UI 组件库，基于 **Base UI**（`@base-ui/react`）、**Animate UI**（`@animate-ui/react` + `motion`）、**Tailwind CSS v4** 与 **shadcn Registry** 规范构建。

区别于传统打包发布的 npm 库，Jolio 直接通过静态 JSON 接口（`/r/*.json`）提供干净、未打包的 TypeScript/TSX 源码，让你可以完全掌控并自由定制项目中的每一个组件。

- **在线 Storybook 与 Registry：** [https://jolio.jsonlee12138.com](https://jolio.jsonlee12138.com)
- **Registry 清单：** [https://jolio.jsonlee12138.com/r/registry.json](https://jolio.jsonlee12138.com/r/registry.json)
- **GitHub 仓库：** [https://github.com/JsonLee12138/jolio](https://github.com/JsonLee12138/jolio)

---

## 核心特性

- **分组式 `base-nova` 组件目录** — 62 个 UI 基础原语（`@/components/ui/*`）、8 个 AI 与代码块组件（`@/components/ai/*`）、8 个 CMS 中后台业务组件（`@/components/cms/*`），均构建于 `@base-ui/react` 之上。
- **物理驱动动效** — 内置 `@animate-ui/react` 与 `motion` 入场/退场过渡动画，支持全局 `AnimateUIProvider` 与 `ReducedMotionConfig`（`prefers-reduced-motion`）。
- **原生兼容 Tailwind CSS v4 与 UnoCSS** — 采用 `@theme inline` 语义化设计变量（`neutral` `#171717` 主色与 `.dark` 深色模式），主题变量解耦于组件源码，同时兼容 Tailwind v4 与 UnoCSS `presetWind4`。
- **纯 shadcn Registry 源码分发** — 通过 `shadcn` CLI 按需安装单个组件，自动解析所有 `@jolio/*` 跨组件依赖与 npm 包。
- **无障碍与 E2E 测试保障** — 基于 Storybook 10 与 `addon-a11y`（`axe-core`）编写文档，并通过 Playwright 在 Chromium 中完成端到端验证。

---

## 快速开始

### 1. 在 `components.json` 中注册 `@jolio`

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

### 2. 安装组件

```bash
pnpm dlx shadcn@latest add @jolio/button @jolio/dialog @jolio/accordion
```

如需一并安装 Jolio 的 Tailwind v4 主题变量（可选）：

```bash
pnpm dlx shadcn@latest add @jolio/theme
```

### 3. 包裹应用根节点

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

Jolio 在 `skills/` 目录下内置了 3 个精简的 Agent Skill，可用于各类 AI 编程工具（支持 `npx`、`pnpm dlx` 或 `bunx`）：

```bash
# 查看可用 skills
npx skills add JsonLee12138/jolio --list

# 安装核心使用 skill（推荐）
npx skills add JsonLee12138/jolio --skill jolio

# 可选：组件迁移助手与项目规则写入工具
npx skills add JsonLee12138/jolio --skill jolio-migrate
npx skills add JsonLee12138/jolio --skill jolio-rules
```

| Skill                                              | 建议 | 说明                                                                                                                                                                                                                                        |
| -------------------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`jolio`](./skills/jolio/SKILL.md)                 | 推荐 | 安装与使用 `@jolio` UI/CMS/AI 组件、组件选型护栏、`useAnimatedIcon` 动效规范（初始化与按钮悬停；刷新/重置/重试禁止 hover 动画）、Tailwind v4 / UnoCSS 主题配置（含空 `tailwind.config.ts` CLI 锚点）以及通过 `shadcn add --diff` 安全升级。 |
| [`jolio-migrate`](./skills/jolio-migrate/SKILL.md) | 可选 | 从 shadcn/Radix、Sonner、Vaul、Ant Design、MUI 或自研组件渐进式迁移到 `@jolio`，同时保留已有业务定制。                                                                                                                                      |
| [`jolio-rules`](./skills/jolio-rules/SKILL.md)     | 可选 | 以幂等方式在 `AGENTS.md`、`CLAUDE.md`、`.cursor/rules` 或 `.agents/rules` 中写入、更新或移除 `<!-- jolio:start -->` ... `<!-- jolio:end -->` 路由规则块。                                                                                   |

在构建、换肤或升级 UI 时调用 `jolio`；在替换旧组件时调用 `jolio-migrate`；若希望将 Jolio 约定固化到项目规则文件中，执行一次 `jolio-rules` 即可。

---

## 组件目录

### UI（基础组件 — 62 个，安装至 `@/components/ui/*`）

| 分类           | 数量 | 组件                                                                                                                                                                                                                          |
| -------------- | ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **通用与布局** | 10   | `Accordion`, `AspectRatio`, `Button`, `ButtonGroup`, `Card`, `Collapsible`, `Direction`, `Resizable`, `ScrollArea`, `Separator`                                                                                               |
| **表单与输入** | 18   | `Checkbox`, `CheckboxGroup`, `Combobox`, `DatePicker`, `DateTimePicker`, `Field`, `Input`, `InputGroup`, `InputOTP`, `Label`, `NativeSelect`, `RadioGroup`, `Select`, `Slider`, `Switch`, `Textarea`, `Toggle`, `ToggleGroup` |
| **反馈与浮层** | 12   | `Alert`, `AlertDialog`, `Dialog`, `Drawer`, `HoverCard`, `Popover`, `Progress`, `Sheet`, `Skeleton`, `Spinner`, `Toast`, `Tooltip`                                                                                            |
| **导航与菜单** | 9    | `Breadcrumb`, `Command`, `ContextMenu`, `DropdownMenu`, `Menubar`, `NavigationMenu`, `Pagination`, `Sidebar`, `Tabs`                                                                                                          |
| **数据展示**   | 13   | `Avatar`, `Badge`, `Calendar`, `Carousel`, `Chart`, `DataTable`, `Empty`, `Item`, `Kbd`, `Table`, `Tag`, `Tree`, `Typography`                                                                                                 |

### AI（AI 与代码块组件 — 8 个，安装至 `@/components/ai/*`）

| 分类            | 数量 | 组件                                                                                                  |
| --------------- | ---- | ----------------------------------------------------------------------------------------------------- |
| **AI 与代码块** | 8    | `Attachment`, `Bubble`, `CodeBlock`, `Marker`, `Message`, `MessageScroller`, `Questionnaire`, `Trace` |

### CMS（中后台业务组件 — 8 个，安装至 `@/components/cms/*`）

| 分类             | 数量 | 组件                                                                                                              |
| ---------------- | ---- | ----------------------------------------------------------------------------------------------------------------- |
| **CMS 中后台流** | 8    | `FileUpload`, `ProDescriptions`, `ProModal`, `ProTable`, `RowActionBar`, `SchemaForm`, `SearchForm`, `TreeSelect` |

### Hooks（Storybook `Hooks/*` 专栏）

- **弹窗与确认**：`useModal`（`beforeOpen`、`afterOpen`、`afterClose`）、`useConfirm`
- **表单**：`useSchemaForm`（Zod v4 + `fieldsUI` + `fieldMeta`）
- **表格**：`useProTableQuery`、`useColumnSettings`（`LocalStorageColumnSettingStore`）
- **操作栏与工具**：`useRowActionBar`、`useIsMobile`、`useHighlightedCode`、`useComboboxAnchor`

另提供 `theme`（`registry:style`）、`utils` / `date` / `highlighter` / `options` / `animated-icons` / `scroll-fade`（`registry:lib`）以及 `use-animated-icon` / `use-mobile` / `use-highlighted-code`（`registry:hook`）。

---

## 本地开发

```bash
# 安装依赖
pnpm install

# 启动 Storybook 开发服务（http://localhost:6006）
pnpm dev

# 同步 registry.json、构建 /r/*.json 接口并打包 storybook-static
pnpm run build

# 类型检查
pnpm run typecheck

# 运行 Playwright E2E 测试（需先构建 storybook-static）
pnpm run test:e2e
```

---

## 参与贡献

欢迎提交 Issue 与 PR！请在提交前确保 `pnpm run typecheck`、`pnpm run build` 与 `pnpm run test:e2e` 全部通过。

## 开源协议

[MIT](./LICENSE) © 2026 [JsonLee12138](https://github.com/JsonLee12138)
