import antiSlop from "@buildkitgg/oxlint-plugin-anti-slop/recommended";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

export default defineConfig({
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: {
      "@/components/ui": resolve(import.meta.dirname, "registry/default/ui"),
      "@/components/ai": resolve(import.meta.dirname, "registry/default/ai"),
      "@/components/cms": resolve(import.meta.dirname, "registry/default/cms"),
      "@/lib": resolve(import.meta.dirname, "registry/default/lib"),
      "@/hooks": resolve(import.meta.dirname, "registry/default/hooks"),
      "@": resolve(import.meta.dirname, "registry/default"),
    },
  },
  fmt: {
    ignorePatterns: [
      "public/r/**",
      "storybook-static/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  lint: {
    ignorePatterns: [
      "public/r/**",
      "storybook-static/**",
      "playwright-report/**",
      "test-results/**",
    ],
    plugins: ["react", "typescript", "oxc"],
    rules: {
      ...Object.fromEntries(
        Object.entries(antiSlop.rules ?? {}).map(([key, value]) => [key, value]),
      ),
      "anti-slop/no-runtime-typeof": ["error", { allowInTypeGuards: true }],
      "react/rules-of-hooks": "error",
      "react/only-export-components": [
        "warn",
        {
          allowConstantExport: true,
        },
      ],
      "vite-plus/prefer-vite-plus-imports": "error",
    },
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      ...(antiSlop.jsPlugins ?? []),
      {
        name: "vite-plus",
        specifier: "vite-plus/oxlint-plugin",
      },
    ],
  },
  staged: {
    "*": "vp check --fix",
  },
  test: {
    exclude: ["e2e/**", "storybook-static/**", "public/**", "node_modules/**"],
    projects: [
      {
        extends: true,
        plugins: [
          storybookTest({
            configDir: resolve(import.meta.dirname, ".storybook"),
          }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
          setupFiles: [".storybook/vitest.setup.ts"],
          exclude: ["e2e/**", "storybook-static/**", "public/**", "node_modules/**"],
        },
      },
    ],
  },
});
