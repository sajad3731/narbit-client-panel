import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@narbit/uikit";
import { toast } from "sonner";

const meta = {
  title: "Components/Toaster",
  component: () => null,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="gap-2 flex flex-wrap">
      <Button onClick={() => toast.success("تراکنش با موفقیت انجام شد")}>
        موفقیت
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast.info("اطلاعات جدید در دسترس است")}
      >
        اطلاعات
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.warning("هشدار: موجودی کم است")}
      >
        هشدار
      </Button>
      <Button
        variant="destructive"
        onClick={() => toast.error("خطا در انجام تراکنش")}
      >
        خطا
      </Button>
      <Button onClick={() => toast.loading("در حال پردازش...")}>
        بارگذاری
      </Button>
    </div>
  ),
};

export const TradingToasts: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="gap-2 flex flex-wrap">
        <Button onClick={() => toast.success("سفارش خرید با موفقیت ثبت شد")}>
          ثبت سفارش
        </Button>
        <Button
          variant="secondary"
          onClick={() => toast.info("قیمت به ۵۰,۰۰۰ USDT رسید")}
        >
          اطلاع قیمت
        </Button>
        <Button
          variant="outline"
          onClick={() => toast.warning("موجودی شما برای این معامله کافی نیست")}
        >
          هشدار موجودی
        </Button>
        <Button
          variant="destructive"
          onClick={() => toast.error("خطا در اتصال به سرور")}
        >
          خطای اتصال
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        UIKitProvider از قبل Toaster را نصب می‌کند، بنابراین فقط toast() را
        فراخوانی کنید.
      </p>
    </div>
  ),
};

export const WithActions: Story = {
  render: () => (
    <Button onClick={() => toast.success("سفارش ثبت شد")}>ثبت با عملیات</Button>
  ),
};
