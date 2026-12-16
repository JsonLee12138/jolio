import { useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { StoryText } from "../story-i18n";

type SliderChangeHandler = ComponentProps<typeof Slider>["onValueChange"];

function InteractiveSliderDemo({ onValueChange }: { onValueChange?: SliderChangeHandler }) {
  const [value, setValue] = useState<number[]>([40]);

  return (
    <div className="w-full max-w-xs space-y-3">
      <div className="flex items-center justify-between">
        <Label id="slider-interactive-label">
          <StoryText en="Opacity" zh="不透明度" />
        </Label>
        <span className="text-xs font-medium text-muted-foreground">{value[0]}%</span>
      </div>
      <Slider
        aria-labelledby="slider-interactive-label"
        value={value}
        min={0}
        max={100}
        step={5}
        onValueChange={(nextValue, eventDetails) => {
          const normalized = Array.isArray(nextValue) ? [...nextValue] : [nextValue];
          setValue(normalized);
          onValueChange?.(nextValue, eventDetails);
        }}
      />
    </div>
  );
}

const meta = {
  title: "UI/Slider",
  component: Slider,
  tags: ["autodocs"],
  args: {
    defaultValue: [50],
    min: 0,
    max: 100,
    step: 1,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof Slider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="w-full max-w-xs space-y-3">
      <Label id="slider-default-label">
        <StoryText en="Volume" zh="音量" />
      </Label>
      <Slider {...args} aria-labelledby="slider-default-label" defaultValue={[50]} />
    </div>
  ),
};

export const RangeAndDisabled: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-6">
      <div className="space-y-3">
        <Label id="slider-range-label">
          <StoryText en="Price range" zh="价格区间" />
        </Label>
        <Slider aria-labelledby="slider-range-label" defaultValue={[25, 75]} min={0} max={100} />
      </div>
      <div className="space-y-3">
        <Label id="slider-disabled-label">
          <StoryText en="Locked threshold" zh="锁定阈值" />
        </Label>
        <Slider aria-labelledby="slider-disabled-label" defaultValue={[60]} disabled />
      </div>
    </div>
  ),
};

export const Interactive: Story = {
  args: {
    onValueChange: fn(),
  },
  render: (args) => <InteractiveSliderDemo onValueChange={args.onValueChange} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const slider = canvas.getByRole("slider", { name: "Opacity" });

    await expect(slider).toHaveAttribute("aria-valuenow", "40");
    slider.focus();
    await userEvent.keyboard("{ArrowRight}");

    await expect(slider).toHaveAttribute("aria-valuenow", "45");
    await expect(canvas.getByText("45%")).toBeVisible();
    await expect(args.onValueChange).toHaveBeenCalledTimes(1);
  },
};
