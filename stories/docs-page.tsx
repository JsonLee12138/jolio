import * as React from "react";
import {
  Anchor,
  ArgTypes,
  Canvas,
  Controls,
  Description,
  DocsContext,
  DocsPage,
  Primary,
  Source,
  Subheading,
  Subtitle,
  Title,
  useOf,
} from "@storybook/addon-docs/blocks";
import { Tag } from "storybook/internal/preview-api";
import { getComponentDocMeta } from "./docs-component-meta";
import { DocsLinkList, useDocsI18n } from "./docs-i18n";
import { getLocalizedStoryLabel } from "./story-label-i18n";

function renderInlineCodeText(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);

  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return <code key={`code-${idx}`}>{part.slice(1, -1)}</code>;
    }

    return <React.Fragment key={`text-${idx}`}>{part}</React.Fragment>;
  });
}

function LocalizedStories({ title }: { title: string }) {
  const { locale } = useDocsI18n();
  const { componentStories, projectAnnotations, getStoryContext } = React.useContext(DocsContext);

  const rawFilter = projectAnnotations.parameters?.docs?.stories?.filter;
  let stories = componentStories();

  if (rawFilter) {
    stories = stories.filter((story) => rawFilter(story, getStoryContext(story)));
  }

  if (stories.some((story) => story.tags?.includes(Tag.AUTODOCS))) {
    stories = stories.filter((story) => story.tags?.includes(Tag.AUTODOCS) && !story.usesMount);
  }

  // Primary story is rendered above Controls; render only secondary stories here.
  stories = stories.slice(1);

  if (stories.length === 0) {
    return null;
  }

  return (
    <>
      <h2>{title}</h2>
      {stories.map((story) => (
        <Anchor key={story.id} storyId={story.id}>
          <Subheading>{getLocalizedStoryLabel(story.name, locale)}</Subheading>
          <Description of={story.moduleExport} />
          <Canvas
            of={story.moduleExport}
            withToolbar={Boolean(story.parameters.docs?.canvas?.withToolbar)}
            story={{ __forceInitialArgs: true, __primary: false }}
            source={{ __forceInitialArgs: true }}
          />
        </Anchor>
      ))}
    </>
  );
}

/** Custom Storybook Autodocs template supporting zh/en component descriptions, story headings, and cross-links. */
export function LocalizedDocsPage() {
  const { locale, t } = useDocsI18n();
  const resolvedOf = useOf("meta", ["meta"]);
  const metaTitle = resolvedOf.preparedMeta.title;
  const entry = getComponentDocMeta(metaTitle);

  if (!entry) {
    return <DocsPage />;
  }

  const isSingleStory = Object.keys(resolvedOf.csfFile.stories).length === 1;
  const subcomponents = resolvedOf.preparedMeta.subcomponents;
  const hasSubcomponents = Boolean(subcomponents) && Object.keys(subcomponents ?? {}).length > 0;

  return (
    <>
      <Title />
      {locale === "zh" && <Subtitle>{t(entry.subtitleKey)}</Subtitle>}
      <p>{renderInlineCodeText(t(entry.descKey))}</p>
      {entry.related && entry.related.length > 0 && (
        <DocsLinkList label={t("docs.relatedTitle")} items={entry.related} />
      )}

      <h2>{t("docs.installTitle")}</h2>
      <Source language="bash" code={`npx shadcn@latest add @jolio/${entry.registrySlug}`} />

      {isSingleStory && <Description of="story" />}
      <Primary />

      <h2>{t("docs.propsTitle")}</h2>
      <Controls />
      {hasSubcomponents && (
        <>
          <h3>{t("docs.subcomponentsTitle")}</h3>
          <ArgTypes />
        </>
      )}

      {!isSingleStory && <LocalizedStories title={t("docs.storiesTitle")} />}
    </>
  );
}
