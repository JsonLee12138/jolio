import type { Meta, StoryObj } from "@storybook/react-vite";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { StoryText, useStoryLocale } from "../story-i18n";

const PREVIEW_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%231a6cc4'/%3E%3Cstop offset='100%25' stop-color='%232f855a'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='450' fill='url(%23g)'/%3E%3Ccircle cx='220' cy='180' r='90' fill='%23ffffff' fill-opacity='0.22'/%3E%3Crect x='340' y='130' width='310' height='190' rx='18' fill='%23ffffff' fill-opacity='0.18'/%3E%3C/svg%3E";

const SQUARE_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%231a6cc4'/%3E%3Ccircle cx='200' cy='200' r='110' fill='%23ffffff' fill-opacity='0.24'/%3E%3C/svg%3E";

const meta = {
  title: "UI/AspectRatio",
  component: AspectRatio,
  tags: ["autodocs"],
  args: {
    ratio: 16 / 9,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof AspectRatio>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory(args) {
    const { text } = useStoryLocale();

    return (
      <div className="w-full max-w-md">
        <AspectRatio {...args} className="overflow-hidden rounded-lg bg-muted">
          <img
            src={PREVIEW_IMAGE}
            alt={text("Blue and green geometric gradient illustration", "蓝绿几何渐变插图")}
            className="size-full object-cover"
          />
        </AspectRatio>
      </div>
    );
  },
};

export const Ratios: Story = {
  render: function RatiosStory() {
    const { text } = useStoryLocale();

    return (
      <div className="grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            <StoryText en="16:9 Widescreen" zh="16:9 宽屏" />
          </p>
          <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg bg-muted">
            <img
              src={PREVIEW_IMAGE}
              alt={text("16 by 9 widescreen geometric preview", "16:9 宽屏几何预览")}
              className="size-full object-cover"
            />
          </AspectRatio>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            <StoryText en="4:3 Standard" zh="4:3 标准" />
          </p>
          <AspectRatio ratio={4 / 3} className="overflow-hidden rounded-lg bg-muted">
            <img
              src={PREVIEW_IMAGE}
              alt={text("4 by 3 standard geometric preview", "4:3 标准几何预览")}
              className="size-full object-cover"
            />
          </AspectRatio>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            <StoryText en="1:1 Square" zh="1:1 正方形" />
          </p>
          <AspectRatio ratio={1} className="overflow-hidden rounded-lg bg-muted">
            <img
              src={SQUARE_IMAGE}
              alt={text("1 by 1 square geometric preview", "1:1 正方形几何预览")}
              className="size-full object-cover"
            />
          </AspectRatio>
        </div>
      </div>
    );
  },
};
