import type { Meta, StoryObj } from "@storybook/react";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@narbit/uikit";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

const meta = {
  title: "Components/Chart",
  component: ChartContainer,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof ChartContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

const chartData = [
  { time: "۰۰:۰۰", price: 50000 },
  { time: "۰۴:۰۰", price: 51000 },
  { time: "۰۸:۰۰", price: 49500 },
  { time: "۱۲:۰۰", price: 52000 },
  { time: "۱۶:۰۰", price: 51500 },
  { time: "۲۰:۰۰", price: 53000 },
];

const chartConfig = {
  price: {
    label: "قیمت",
    color: "hsl(222.2 47.4% 11.2%)",
  },
} satisfies ChartConfig;

export const Default: Story = {
  render: () => (
    <ChartContainer
      config={chartConfig}
      className="h-72 max-w-2xl rounded-lg w-full border bg-card"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="price" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="hsl(222.2 47.4% 11.2%)"
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor="hsl(222.2 47.4% 11.2%)"
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            tickFormatter={(value) => `$${value / 1000}k`}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area
            type="monotone"
            dataKey="price"
            stroke="hsl(222.2 47.4% 11.2%)"
            fillOpacity={1}
            fill="url(#price)"
          />
        </AreaChart>
      </ResponsiveContainer>
      <ChartLegend content={<ChartLegendContent />} />
    </ChartContainer>
  ),
};

export const TradingChart: Story = {
  render: () => {
    const tradingData = [
      { date: "دیروز", volume: 1200000, trades: 150 },
      { date: "امروز", volume: 1500000, trades: 180 },
    ];

    const config = {
      volume: {
        label: "حجم",
        color: "hsl(222.2 47.4% 11.2%)",
      },
      trades: {
        label: "معاملات",
        color: "hsl(210 40% 96.1%)",
      },
    } satisfies ChartConfig;

    return (
      <ChartContainer
        config={config}
        className="h-72 max-w-2xl rounded-lg w-full border bg-card"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={tradingData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
            <YAxis stroke="hsl(var(--muted-foreground))" />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              type="monotone"
              dataKey="volume"
              stroke="hsl(222.2 47.4% 11.2%)"
              fill="hsl(222.2 47.4% 11.2%)"
              fillOpacity={0.3}
            />
          </AreaChart>
        </ResponsiveContainer>
        <ChartLegend content={<ChartLegendContent />} />
      </ChartContainer>
    );
  },
};
