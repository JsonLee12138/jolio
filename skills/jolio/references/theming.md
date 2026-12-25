# Jolio Theming & UnoCSS Setup

**Core rule:** customize all colors, radius, and dark mode tokens in Tailwind theme CSS or `uno.config.*`. Never edit generated `@jolio` component `.tsx` or `.module.css` files to restyle theme tokens.

Jolio animations that need `@property`, `@keyframes`, or `mask-composite` live in co-located pure CSS Modules (`button.module.css`, `trace.module.css`, `lib/scroll-fade.module.css`) that read CSS custom properties (`--border`, `--foreground`, etc.) with zero Tailwind-only syntax—so they work in both Tailwind v4 and UnoCSS.

## 1. Tailwind CSS v4

Override semantic variables in your host stylesheet (after importing `@jolio/theme` if installed, or inside your own `:root` / `.dark` / `@theme inline`):

```css
:root {
  --primary: #0f766e;
  --primary-foreground: #f0fdfa;
  --radius: 0.5rem;
}

.dark {
  --primary: #2dd4bf;
  --primary-foreground: #042f2e;
}
```

`@jolio/theme` is optional; skip overwriting it during upgrades if you customized its tokens.

## 2. UnoCSS + `shadcn` CLI

Install and enable both `unocss-preset-shadcn` and `unocss-preset-animations` alongside `presetWind4()` (or `presetWind3()` if the host requires v3), and include component source paths in `content.pipeline.include`:

```ts
// uno.config.ts
import { defineConfig, presetWind4 } from "unocss";
import presetAnimations from "unocss-preset-animations";
import { presetShadcn } from "unocss-preset-shadcn";

export default defineConfig({
  presets: [
    presetWind4(),
    presetAnimations(),
    presetShadcn({
      // Customize palette, radius, and dark mode tokens here—not in component CSS.
    }),
  ],
  content: {
    pipeline: {
      include: [/\.(vue|svelte|[jt]sx|mdx?|astro|html)($|\?)/, "(components|src)/**/*.{js,ts}"],
    },
  },
});
```

### Empty Tailwind Config Anchor (required for `shadcn` CLI in UnoCSS)

Keep an empty Tailwind config file solely so `shadcn add @jolio/...` detects Tailwind and generates components cleanly without affecting UnoCSS builds:

```ts
// tailwind.config.ts
// Empty anchor for shadcn CLI framework detection; styling is handled by UnoCSS.
export default {};
```

If the project runs `knip`, add `"tailwind.config.ts"` to `knip.json` `ignore` so dead-file checks keep it.
