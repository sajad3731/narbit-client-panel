import type { Meta, StoryObj } from "@storybook/react";
import { ScrollArea, ScrollBar } from "@narbit/uikit";
import { Card, CardContent } from "@narbit/uikit";

const meta = {
  title: "Components/ScrollArea",
  component: ScrollArea,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ScrollArea className="h-48 w-96 rounded-md p-4 border">
      <div className="space-y-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="text-sm">
            تراکنش {i + 1}: خرید ۰.۰۰۱ BTC با قیمت ۵۰,۰۰۰ USDT
          </div>
        ))}
      </div>
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  ),
};

export const TradingHistory: Story = {
  render: () => (
    <ScrollArea className="h-64 w-96 rounded-md border">
      <div className="p-4 space-y-3">
        {Array.from({ length: 15 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-3">
              <div className="flex justify-between">
                <span className="text-sm font-medium">خرید BTC</span>
                <span className="text-sm text-muted-foreground">۱۴:۳۰</span>
              </div>
              <div className="text-xs mt-1 text-muted-foreground">
                ۰.۰۰۱ BTC × ۵۰,۰۰۰ USDT
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <ScrollArea className="w-96 rounded-md border whitespace-nowrap">
      <div className="space-x-4 p-4 flex w-max">
        {[
          "بیت‌کوین",
          "اتریوم",
          "تتر",
          "بایننس",
          "سولانا",
          "کاردانو",
          "پولکادات",
        ].map((coin) => (
          <div key={coin} className="p-4 rounded-lg border">
            {coin}
          </div>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
};
