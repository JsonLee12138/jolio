import * as React from "react";
import type { DocsLocale } from "./story-label-i18n";

interface StoryLocaleHelpers {
  locale: DocsLocale;
  isZh: boolean;
  text: (en: string, zh: string) => string;
  localizeArg: (value: React.ReactNode, defaultEn: string, defaultZh: string) => React.ReactNode;
}

const ENGLISH_STORY_LOCALE: StoryLocaleHelpers = {
  locale: "en",
  isZh: false,
  text: (en) => en,
  localizeArg: (value) => value,
};

/** Keeps demo canvas copy invariant in English while Docs/Sidebar story option labels follow locale. */
export function useStoryLocale(): StoryLocaleHelpers {
  return ENGLISH_STORY_LOCALE;
}

interface StoryTextProps {
  en: React.ReactNode;
  zh: React.ReactNode;
}

export function StoryText({ en }: StoryTextProps) {
  return <>{en}</>;
}
