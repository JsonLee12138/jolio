import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { StoryText, useStoryLocale } from "../story-i18n";

const TAGS = Array.from({ length: 18 }, (_, index) => `v1.0.${18 - index}`);

const ARTWORKS = [
  { id: "aurora", artist: "Mina Sato", color: "%231a6cc4" },
  { id: "canopy", artist: "Leo Park", color: "%232f855a" },
  { id: "amber", artist: "Nadia Cruz", color: "%23b7791f" },
  { id: "prism", artist: "Owen Hart", color: "%23805ad5" },
];

const meta = {
  title: "UI/ScrollArea",
  component: ScrollArea,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ScrollArea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ScrollArea className="h-56 w-64 rounded-md border">
      <div className="p-4">
        <h4 className="mb-3 text-sm leading-none font-medium">
          <StoryText en="Release tags" zh="发布标签" />
        </h4>
        {TAGS.map((tag, index) => (
          <div key={tag}>
            <div className="text-sm">{tag}</div>
            {index < TAGS.length - 1 && <Separator className="my-2" />}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
};

export const Horizontal: Story = {
  render: function HorizontalScrollArea() {
    const { text } = useStoryLocale();

    return (
      <ScrollArea className="w-80 rounded-md border whitespace-nowrap">
        <div className="flex w-max space-x-4 p-4">
          {ARTWORKS.map((artwork) => (
            <figure key={artwork.id} className="shrink-0">
              <div className="overflow-hidden rounded-md">
                <img
                  src={`data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'%3E%3Crect width='160' height='120' fill='${artwork.color}'/%3E%3Ccircle cx='80' cy='60' r='32' fill='%23ffffff' fill-opacity='0.25'/%3E%3C/svg%3E`}
                  alt={text(
                    `Artwork ${artwork.id} by ${artwork.artist}`,
                    `${artwork.artist} 的作品 ${artwork.id}`,
                  )}
                  className="aspect-[4/3] h-28 w-36 object-cover"
                />
              </div>
              <figcaption className="pt-2 text-xs text-muted-foreground">
                <StoryText en="Photo by " zh="摄影：" />
                <span className="font-medium text-foreground">{artwork.artist}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    );
  },
};
