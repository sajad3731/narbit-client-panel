import type { Meta, StoryObj } from "@storybook/react";
import { Separator } from "@narbit/uikit";

const meta = {
  title: "Components/Separator",
  component: Separator,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
      description: "Separator orientation",
      defaultValue: "horizontal",
    },
    decorative: {
      control: "boolean",
      description: "Decorative separator (no accessibility role)",
      defaultValue: true,
    },
  },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    orientation: "horizontal",
    decorative: true,
  },
  render: (args) => (
    <div className="space-y-4 w-64">
      <p className="text-sm">قیمت فعلی</p>
      <Separator {...args} />
      <p className="text-sm">۵۰,۰۰۰ USDT</p>
    </div>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <div className="space-y-4 w-64">
      <div>
        <p className="font-medium">بیت‌کوین</p>
        <p className="text-sm text-muted-foreground">BTC/USDT</p>
      </div>
      <Separator orientation="horizontal" />
      <div>
        <p className="font-medium">اتریوم</p>
        <p className="text-sm text-muted-foreground">ETH/USDT</p>
      </div>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="gap-4 h-20 flex items-center">
      <span>خرید</span>
      <Separator orientation="vertical" />
      <span>فروش</span>
      <Separator orientation="vertical" />
      <span>تبدیل</span>
    </div>
  ),
};

export const TradingSeparator: Story = {
  render: () => (
    <div className="space-y-4 w-80">
      <div className="flex justify-between">
        <span className="text-sm">موجودی</span>
        <span className="text-sm font-medium">۱۲,۵۰۰ USDT</span>
      </div>
      <Separator />
      <div className="flex justify-between">
        <span className="text-sm">در دست بررسی</span>
        <span className="text-sm font-medium">۵۰۰ USDT</span>
      </div>
      <Separator />
      <div className="flex justify-between">
        <span className="text-sm">قابل برداشت</span>
        <span className="text-sm font-medium">۱۲,۰۰۰ USDT</span>
      </div>
    </div>
  ),
};
