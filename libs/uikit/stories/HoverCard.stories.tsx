import type { Meta, StoryObj } from "@storybook/react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@narbit/uikit";

const meta = {
  title: "Components/HoverCard",
  component: HoverCard,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof HoverCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <HoverCard>
      <HoverCardTrigger className="cursor-pointer text-primary underline-offset-4 hover:underline">
        بیت‌کوین
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="space-y-1">
          <p className="font-semibold">بیت‌کوین (BTC)</p>
          <p className="text-sm text-muted-foreground">
            قیمت فعلی: ۵۰,۰۰۰ USDT
          </p>
          <p className="text-sm text-muted-foreground">
            تغییر ۲۴h: <span className="text-green-500">+۲.۵%</span>
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
};

export const TradingInfo: Story = {
  render: () => (
    <HoverCard>
      <HoverCardTrigger className="cursor-pointer text-primary underline-offset-4 hover:underline">
        @معامله‌گر
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="space-y-1">
          <p className="font-semibold">معامله‌گر حرفه‌ای</p>
          <p className="text-sm text-muted-foreground">عضو از: ۱۴۰۲/۰۱/۱۵</p>
          <div className="gap-4 text-sm mt-2 flex items-center text-muted-foreground">
            <span>۱۲ معامله</span>
            <span>۳ سفارش فعال</span>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
};

export const CoinDetails: Story = {
  render: () => (
    <HoverCard>
      <HoverCardTrigger className="cursor-pointer text-primary underline-offset-4 hover:underline">
        BTC/USDT
      </HoverCardTrigger>
      <HoverCardContent className="w-80">
        <div className="space-y-2">
          <div>
            <p className="font-semibold">بیت‌کوین / تتر</p>
            <p className="text-sm text-muted-foreground">جفت ارز محبوب</p>
          </div>
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">حجم ۲۴h:</span>
              <span>۱.۲B USDT</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">تغییر ۲۴h:</span>
              <span className="text-green-500">+۲.۵%</span>
            </div>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
};
