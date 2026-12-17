import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { useStoryLocale } from "../story-i18n";

const meta = {
  title: "UI/Carousel",
  component: Carousel,
  tags: ["autodocs"],
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Carousel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory() {
    const { text } = useStoryLocale();

    return (
      <div className="mx-auto w-full max-w-sm px-12">
        <Carousel aria-label={text("Featured slides", "精选轮播")}>
          <CarouselContent>
            {[1, 2, 3, 4].map((index) => (
              <CarouselItem key={index}>
                <Card>
                  <CardContent className="flex aspect-square items-center justify-center p-6">
                    <span className="text-3xl font-semibold">{index}</span>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    );
  },
};

export const MultiColumn: Story = {
  render: function MultiColumnStory() {
    const { text } = useStoryLocale();

    return (
      <div className="mx-auto w-full max-w-md px-12">
        <Carousel opts={{ align: "start" }} aria-label={text("Multi-column slides", "多列轮播")}>
          <CarouselContent>
            {[1, 2, 3, 4, 5, 6].map((index) => (
              <CarouselItem key={index} className="basis-1/3">
                <Card>
                  <CardContent className="flex aspect-square items-center justify-center p-4">
                    <span className="text-xl font-semibold">{index}</span>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    );
  },
};

export const Interactive: Story = {
  render: function InteractiveStory() {
    const { text } = useStoryLocale();

    const slides = [
      text("Slide 1", "幻灯片 1"),
      text("Slide 2", "幻灯片 2"),
      text("Slide 3", "幻灯片 3"),
    ];

    return (
      <div className="mx-auto w-full max-w-sm px-12">
        <Carousel aria-label={text("Interactive slides", "交互式轮播")}>
          <CarouselContent>
            {slides.map((label) => (
              <CarouselItem key={label}>
                <Card>
                  <CardContent className="flex aspect-video items-center justify-center p-6">
                    <span className="text-lg font-medium">{label}</span>
                  </CardContent>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const prevButton = canvas.getByRole("button", { name: "Previous slide" });
    const nextButton = canvas.getByRole("button", { name: "Next slide" });

    await expect(window.getComputedStyle(prevButton).position).toBe("absolute");
    await expect(window.getComputedStyle(nextButton).position).toBe("absolute");

    await waitFor(() => expect(nextButton).toBeEnabled(), { timeout: 3000 });
    await expect(prevButton).toBeDisabled();

    await userEvent.click(nextButton);
    await waitFor(() => expect(prevButton).toBeEnabled(), { timeout: 3000 });

    await userEvent.click(prevButton);
    await waitFor(() => expect(prevButton).toBeDisabled(), { timeout: 3000 });
  },
};
