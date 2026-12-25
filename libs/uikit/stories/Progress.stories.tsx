import type { Meta, StoryObj } from "@storybook/react";
import { Progress } from "@narbit/uikit";

const meta = {
  title: "Components/Progress",
  component: Progress,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    value: {
      control: { type: "range", min: 0, max: 100, step: 1 },
      description: "Progress value (0-100)",
      defaultValue: 0,
    },
    max: {
      control: { type: "number", min: 1 },
      description: "Maximum value",
      defaultValue: 100,
    },
  },
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    value: 50,
    max: 100,
  },
};

export const Variants: Story = {
  render: () => (
    <div className="space-y-4 w-96">
      <div className="space-y-2">
        <div className="text-sm flex justify-between">
          <span>پیشرفت معامله</span>
          <span>۲۵%</span>
        </div>
        <Progress value={25} />
      </div>
      <div className="space-y-2">
        <div className="text-sm flex justify-between">
          <span>تکمیل سفارش</span>
          <span>۵۰%</span>
        </div>
        <Progress value={50} />
      </div>
      <div className="space-y-2">
        <div className="text-sm flex justify-between">
          <span>تأیید تراکنش</span>
          <span>۷۵%</span>
        </div>
        <Progress value={75} />
      </div>
      <div className="space-y-2">
        <div className="text-sm flex justify-between">
          <span>تکمیل شده</span>
          <span>۱۰۰%</span>
        </div>
        <Progress value={100} />
      </div>
    </div>
  ),
};

export const TradingProgress: Story = {
  render: () => (
    <div className="space-y-6 w-96">
      <div className="space-y-2">
        <div className="text-sm flex justify-between">
          <span>مقدار خرید شده</span>
          <span>۰.۰۰۷۵ / ۰.۰۱ BTC</span>
        </div>
        <Progress value={75} />
        <p className="text-xs text-muted-foreground">۷۵% از سفارش تکمیل شد</p>
      </div>
      <div className="space-y-2">
        <div className="text-sm flex justify-between">
          <span>حد ضرر</span>
          <span>۴۵,۰۰۰ USDT</span>
        </div>
        <Progress value={90} className="bg-yellow-500" />
        <p className="text-xs text-muted-foreground">۹۰% تا رسیدن به حد ضرر</p>
      </div>
    </div>
  ),
};
