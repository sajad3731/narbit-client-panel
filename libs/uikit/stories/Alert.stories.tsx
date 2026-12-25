import type { Meta, StoryObj } from "@storybook/react";
import { Alert, AlertDescription, AlertTitle } from "@narbit/uikit";

const meta = {
  title: "Components/Alert",
  component: Alert,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Alert>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Alert className="w-96">
      <AlertTitle>توجه</AlertTitle>
      <AlertDescription>
        تراکنش شما با موفقیت انجام شد. مبلغ به کیف پول شما اضافه شد.
      </AlertDescription>
    </Alert>
  ),
};

export const Success: Story = {
  render: () => (
    <Alert className="w-96 border-green-500 bg-green-50 dark:bg-green-950">
      <AlertTitle className="text-green-800 dark:text-green-200">
        موفقیت
      </AlertTitle>
      <AlertDescription className="text-green-700 dark:text-green-300">
        سفارش خرید شما با موفقیت ثبت شد.
      </AlertDescription>
    </Alert>
  ),
};

export const Warning: Story = {
  render: () => (
    <Alert className="w-96 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
      <AlertTitle className="text-yellow-800 dark:text-yellow-200">
        هشدار
      </AlertTitle>
      <AlertDescription className="text-yellow-700 dark:text-yellow-300">
        موجودی شما برای این معامله کافی نیست.
      </AlertDescription>
    </Alert>
  ),
};

export const Error: Story = {
  render: () => (
    <Alert className="w-96 border-destructive bg-destructive/10">
      <AlertTitle>خطا</AlertTitle>
      <AlertDescription>
        تراکنش ناموفق بود. لطفاً دوباره تلاش کنید.
      </AlertDescription>
    </Alert>
  ),
};

export const TradingAlerts: Story = {
  render: () => (
    <div className="space-y-4 w-96">
      <Alert>
        <AlertTitle>سفارش تکمیل شد</AlertTitle>
        <AlertDescription>
          سفارش خرید ۰.۰۰۱ BTC با قیمت ۵۰,۰۰۰ USDT تکمیل شد.
        </AlertDescription>
      </Alert>
      <Alert className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
        <AlertTitle className="text-yellow-800 dark:text-yellow-200">
          هشدار قیمت
        </AlertTitle>
        <AlertDescription className="text-yellow-700 dark:text-yellow-300">
          قیمت بیت‌کوین به ۴۹,۰۰۰ USDT رسید.
        </AlertDescription>
      </Alert>
    </div>
  ),
};
