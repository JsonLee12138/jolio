import type { Meta, StoryObj } from "@storybook/react-vite";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useStoryLocale } from "../story-i18n";

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

const zhChartData = [
  { month: "一月", desktop: 186, mobile: 80 },
  { month: "二月", desktop: 305, mobile: 200 },
  { month: "三月", desktop: 237, mobile: 120 },
  { month: "四月", desktop: 73, mobile: 190 },
  { month: "五月", desktop: 209, mobile: 130 },
  { month: "六月", desktop: 214, mobile: 140 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--chart-1)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const zhChartConfig = {
  desktop: {
    label: "桌面端",
    color: "var(--chart-1)",
  },
  mobile: {
    label: "移动端",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const zhSingleSeriesConfig = {
  desktop: {
    label: "桌面端",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const defaultChartChildren = (
  <BarChart accessibilityLayer data={chartData}>
    <CartesianGrid vertical={false} />
    <XAxis
      dataKey="month"
      tickLine={false}
      tickMargin={10}
      axisLine={false}
      tickFormatter={(value: string) => value.slice(0, 3)}
    />
    <ChartTooltip content={<ChartTooltipContent />} />
    <ChartLegend content={<ChartLegendContent />} />
    <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} isAnimationActive={false} />
    <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} isAnimationActive={false} />
  </BarChart>
);

const zhDefaultChartChildren = (
  <BarChart accessibilityLayer data={zhChartData}>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
    <ChartTooltip content={<ChartTooltipContent />} />
    <ChartLegend content={<ChartLegendContent />} />
    <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} isAnimationActive={false} />
    <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} isAnimationActive={false} />
  </BarChart>
);

const zhSingleSeriesChildren = (
  <BarChart accessibilityLayer data={zhChartData}>
    <CartesianGrid vertical={false} />
    <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
    <ChartTooltip content={<ChartTooltipContent hideIndicator />} />
    <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} isAnimationActive={false} />
  </BarChart>
);

const meta = {
  title: "UI/Chart",
  component: ChartContainer,
  tags: ["autodocs"],
  args: {
    config: chartConfig,
    className: "min-h-[240px] w-full max-w-lg",
    children: defaultChartChildren,
  },
  parameters: {
    a11y: {
      test: "error",
    },
  },
} satisfies Meta<typeof ChartContainer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: function DefaultStory(args) {
    const { isZh } = useStoryLocale();

    return (
      <div className="w-full max-w-lg">
        <ChartContainer {...args} config={isZh ? zhChartConfig : args.config}>
          {isZh ? zhDefaultChartChildren : args.children}
        </ChartContainer>
      </div>
    );
  },
};

export const SingleSeries: Story = {
  args: {
    config: {
      desktop: {
        label: "Desktop",
        color: "var(--chart-1)",
      },
    },
    children: (
      <BarChart accessibilityLayer data={chartData}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value: string) => value.slice(0, 3)}
        />
        <ChartTooltip content={<ChartTooltipContent hideIndicator />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} isAnimationActive={false} />
      </BarChart>
    ),
  },
  render: function SingleSeriesStory(args) {
    const { isZh } = useStoryLocale();

    return (
      <div className="w-full max-w-lg">
        <ChartContainer {...args} config={isZh ? zhSingleSeriesConfig : args.config}>
          {isZh ? zhSingleSeriesChildren : args.children}
        </ChartContainer>
      </div>
    );
  },
};
