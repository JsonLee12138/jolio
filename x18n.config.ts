export default {
  sourceLocale: "en",
  locales: ["en", "zh"],
  keyStyle: "flat" as const,
  keySeparator: false as const,
  resources: [
    {
      pattern: "stories/locales/{locale}.json",
      keySeparator: false as const,
    },
  ],
  usage: {
    include: [
      "stories/docs-i18n.tsx",
      "stories/docs-page.tsx",
      "stories/docs-component-meta.ts",
      "stories/story-label-i18n.ts",
    ],
    calls: [{ callee: ["t"], key: 0 }],
  },
  checks: {
    "unused-key": "off" as const,
    "identical-to-source": "off" as const,
  },
};
