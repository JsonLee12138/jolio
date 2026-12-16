import enMessages from "./locales/en.json";
import zhMessages from "./locales/zh.json";

export type DocsLocale = "en" | "zh";

export type DocsLocaleSetting = "system" | DocsLocale;

export type DocsThemeSetting = "system" | "light" | "dark";

export type DocsGlobalInput = string | number | boolean | null | undefined;

export type DocsMessageKey = keyof typeof enMessages;

export const MESSAGE_CATALOG = {
  en: enMessages,
  zh: zhMessages,
} satisfies Record<DocsLocale, Record<DocsMessageKey, string>>;

function normalizeLabelKey(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
}

function isDocsMessageKey(key: string): key is DocsMessageKey {
  return key in enMessages;
}

const STORY_LABEL_KEY_MAP: ReadonlyMap<string, DocsMessageKey> = new Map(
  Object.keys(enMessages)
    .filter((key): key is DocsMessageKey => key.startsWith("story.") && isDocsMessageKey(key))
    .map((key) => [normalizeLabelKey(key.slice("story.".length)), key]),
);

const SIDEBAR_DOC_KEY_MAP: ReadonlyMap<string, DocsMessageKey> = new Map(
  Object.keys(enMessages)
    .filter((key): key is DocsMessageKey => key.startsWith("sidebar.") && isDocsMessageKey(key))
    .map((key) => [normalizeLabelKey(key.slice("sidebar.".length)), key]),
);

export function normalizeDocsLocaleSetting(raw: DocsGlobalInput): DocsLocaleSetting {
  if (raw === "zh" || raw === "en" || raw === "system") {
    return raw;
  }

  return "system";
}

export function normalizeDocsThemeSetting(raw: DocsGlobalInput): DocsThemeSetting {
  if (raw === "light" || raw === "dark" || raw === "system") {
    return raw;
  }

  return "system";
}

export function resolveDocsLocale(setting: DocsLocaleSetting): DocsLocale {
  if (setting === "en" || setting === "zh") {
    return setting;
  }

  if (typeof navigator !== "undefined") {
    const preferred = navigator.languages?.[0] ?? navigator.language ?? "";

    if (preferred.toLowerCase().startsWith("zh")) {
      return "zh";
    }
  }

  return "en";
}

/** Returns a localized heading/sidebar label for a Storybook story option, preserving unknowns. */
export function getLocalizedStoryLabel(storyName: string, locale: DocsLocale): string {
  const key = STORY_LABEL_KEY_MAP.get(normalizeLabelKey(storyName));

  return key ? MESSAGE_CATALOG[locale][key] : storyName;
}

/** Returns a localized sidebar label for Docs / MDX index entries, preserving unknowns. */
export function getLocalizedSidebarDocLabel(docName: string, locale: DocsLocale): string {
  const key = SIDEBAR_DOC_KEY_MAP.get(normalizeLabelKey(docName));

  return key ? MESSAGE_CATALOG[locale][key] : docName;
}
