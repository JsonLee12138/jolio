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
  render: () => (
    <div className="mx-auto w-full max-w-sm px-12">
      <Carousel aria-label="Featured slides">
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
  ),
};

export const MultiColumn: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-md px-12">
      <Carousel opts={{ align: "start" }} aria-label="Multi-column slides">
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
  ),
};

export const Interactive: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-sm px-12">
      <Carousel aria-label="Interactive slides">
        <CarouselContent>
          {["Slide 1", "Slide 2", "Slide 3"].map((label) => (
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
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const prevButton = canvas.getByRole("button", { name: "Previous slide" });
    const nextButton = canvas.getByRole("button", { name: "Next slide" });

    await waitFor(() => expect(nextButton).toBeEnabled(), { timeout: 3000 });
    await expect(prevButton).toBeDisabled();

    await userEvent.click(nextButton);
    await waitFor(() => expect(prevButton).toBeEnabled(), { timeout: 3000 });

    await userEvent.click(prevButton);
    await waitFor(() => expect(prevButton).toBeDisabled(), { timeout: 3000 });
  },
};
