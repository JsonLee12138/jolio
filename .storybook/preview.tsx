import * as React from "react";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";
import { DocsContainer, type DocsContainerProps } from "@storybook/addon-docs/blocks";
import type { Preview } from "@storybook/react-vite";
import { GLOBALS_UPDATED } from "storybook/internal/core-events";
import { themes } from "storybook/theming";
import { isFunction } from "../registry/default/lib/utils";
import "../registry/default/styles/globals.css";
import {
  DocsI18nProvider,
  type DocsGlobalInput,
  type DocsLocaleSetting,
  type DocsThemeSetting,
  normalizeDocsLocaleSetting,
  normalizeDocsThemeSetting,
} from "../stories/docs-i18n";
import { LocalizedDocsPage } from "../stories/docs-page";

interface DocsUrlGlobals {
  theme?: string;
  locale?: string;
}

interface InitialDocsGlobals {
  theme: DocsThemeSetting;
  locale: DocsLocaleSetting;
}

interface DocsGlobalsRecord {
  theme?: DocsGlobalInput;
  locale?: DocsGlobalInput;
}

function readSystemDark(): boolean {
  if (typeof window === "undefined" || !isFunction(window.matchMedia)) {
    return false;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function useSystemDarkPreference(): boolean {
  const [systemDark, setSystemDark] = React.useState<boolean>(readSystemDark);

  React.useEffect(() => {
    if (typeof window === "undefined" || !isFunction(window.matchMedia)) {
      return;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemDark(event.matches);
    };

    media.addEventListener("change", handleChange);

    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, []);

  return systemDark;
}

function parseUrlGlobals(): DocsUrlGlobals {
  if (typeof window === "undefined") {
    return {};
  }

  const raw = new URLSearchParams(window.location.search).get("globals");

  if (!raw) {
    return {};
  }

  const parsed: DocsUrlGlobals = {};

  for (const segment of raw.split(";")) {
    const colonIdx = segment.indexOf(":");

    if (colonIdx <= 0) {
      continue;
    }

    const key = segment.slice(0, colonIdx).trim();
    const val = segment.slice(colonIdx + 1).trim();

    if (key === "theme") {
      parsed.theme = val;
    } else if (key === "locale") {
      parsed.locale = val;
    }
  }

  return parsed;
}

function readInitialDocsGlobals(context: DocsContainerProps["context"]): InitialDocsGlobals {
  const urlGlobals = parseUrlGlobals();
  const projectGlobals = context.projectAnnotations.initialGlobals ?? {};
  let storyTheme: DocsGlobalInput;
  let storyLocale: DocsGlobalInput;

  try {
    const storyGlobals = context.getStoryContext(context.storyById()).globals;
    storyTheme = storyGlobals.theme;
    storyLocale = storyGlobals.locale;
  } catch {
    storyTheme = undefined;
    storyLocale = undefined;
  }

  return {
    theme: normalizeDocsThemeSetting(
      urlGlobals.theme ?? storyTheme ?? projectGlobals.theme ?? "system",
    ),
    locale: normalizeDocsLocaleSetting(
      urlGlobals.locale ?? storyLocale ?? projectGlobals.locale ?? "system",
    ),
  };
}

function applyDarkClass(isDark: boolean) {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
}

function ThemeDocumentSync({
  themeSetting,
  children,
}: {
  themeSetting: DocsThemeSetting;
  children: React.ReactNode;
}) {
  const systemDark = useSystemDarkPreference();
  const isDark = themeSetting === "dark" || (themeSetting === "system" && systemDark);

  React.useLayoutEffect(() => {
    applyDarkClass(isDark);
  }, [isDark]);

  return <>{children}</>;
}

function ThemedDocsContainer({
  children,
  context,
  ...rest
}: React.PropsWithChildren<DocsContainerProps>) {
  const [globalsState, setGlobalsState] = React.useState(() => readInitialDocsGlobals(context));
  const systemDark = useSystemDarkPreference();

  React.useEffect(() => {
    const handleGlobalsUpdated = (payload: {
      globals?: DocsGlobalsRecord;
      userGlobals?: DocsGlobalsRecord;
    }) => {
      const merged = payload.globals ?? payload.userGlobals;

      if (!merged) {
        return;
      }

      setGlobalsState((prev) => ({
        theme: "theme" in merged ? normalizeDocsThemeSetting(merged.theme) : prev.theme,
        locale: "locale" in merged ? normalizeDocsLocaleSetting(merged.locale) : prev.locale,
      }));
    };

    context.channel.on(GLOBALS_UPDATED, handleGlobalsUpdated);

    return () => {
      context.channel.off(GLOBALS_UPDATED, handleGlobalsUpdated);
    };
  }, [context.channel]);

  const isDark = globalsState.theme === "dark" || (globalsState.theme === "system" && systemDark);

  React.useLayoutEffect(() => {
    applyDarkClass(isDark);
  }, [isDark]);

  return (
    <DocsContainer {...rest} context={context} theme={isDark ? themes.dark : themes.light}>
      <DocsI18nProvider localeSetting={globalsState.locale}>{children}</DocsI18nProvider>
    </DocsContainer>
  );
}

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    theme: {
      name: "Theme",
      description: "Color theme (System / Light / Dark)",
      toolbar: {
        icon: "mirror",
        items: [
          { value: "system", title: "System / 跟随系统", icon: "mirror" },
          { value: "light", title: "Light / 浅色", icon: "sun" },
          { value: "dark", title: "Dark / 深色", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      name: "Locale",
      description: "Documentation language (System / 中文 / English)",
      toolbar: {
        icon: "globe",
        items: [
          { value: "system", title: "System / 跟随系统" },
          { value: "zh", title: "中文" },
          { value: "en", title: "English" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "system",
    locale: "system",
  },
  decorators: [
    (Story, context) => {
      const themeSetting = normalizeDocsThemeSetting(context.globals.theme);
      const localeSetting = normalizeDocsLocaleSetting(context.globals.locale);

      return (
        <ThemeDocumentSync themeSetting={themeSetting}>
          <DocsI18nProvider localeSetting={localeSetting}>
            <AnimateUIProvider>
              <ReducedMotionConfig>
                <Story />
              </ReducedMotionConfig>
            </AnimateUIProvider>
          </DocsI18nProvider>
        </ThemeDocumentSync>
      );
    },
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      toc: true,
      container: ThemedDocsContainer,
      page: LocalizedDocsPage,
    },
    a11y: {
      test: "error",
    },
  },
};

export default preview;
