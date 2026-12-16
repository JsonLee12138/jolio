import * as React from "react";
import { addons, useGlobals, type HashEntry } from "storybook/manager-api";
import { isString } from "../registry/default/lib/utils";
import {
  getLocalizedSidebarDocLabel,
  getLocalizedStoryLabel,
  normalizeDocsLocaleSetting,
  resolveDocsLocale,
} from "../stories/story-label-i18n";

function parseUrlLocaleSetting(): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  const raw = new URLSearchParams(window.location.search).get("globals");

  if (!raw) {
    return undefined;
  }

  for (const segment of raw.split(";")) {
    const colonIdx = segment.indexOf(":");

    if (colonIdx > 0 && segment.slice(0, colonIdx).trim() === "locale") {
      return segment.slice(colonIdx + 1).trim();
    }
  }

  return undefined;
}

function LocalizedSidebarLabel({ item }: { item: HashEntry }) {
  const [globals] = useGlobals();
  const rawLocale = isString(globals.locale) ? globals.locale : parseUrlLocaleSetting();
  const locale = resolveDocsLocale(normalizeDocsLocaleSetting(rawLocale));

  const label =
    item.type === "story"
      ? getLocalizedStoryLabel(item.name, locale)
      : item.type === "docs"
        ? getLocalizedSidebarDocLabel(item.name, locale)
        : item.name;

  return React.createElement(React.Fragment, null, label);
}

addons.setConfig({
  sidebar: {
    renderLabel: (item) => {
      if (item.type === "story" || item.type === "docs") {
        return React.createElement(LocalizedSidebarLabel, { item });
      }

      return item.name;
    },
  },
});
