import type { Meta, StoryObj } from "@storybook/react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@narbit/uikit";
import { Button } from "@narbit/uikit";
import { Input } from "@narbit/uikit";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/Dialog",
  component: Dialog,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>باز کردن دیالوگ</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>تأیید معامله</DialogTitle>
          <DialogDescription>
            آیا از انجام این معامله اطمینان دارید؟
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline">لغو</Button>
          <Button>تأیید</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const TradingDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>ثبت سفارش خرید</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>سفارش خرید بیت‌کوین</DialogTitle>
          <DialogDescription>جزئیات سفارش خود را وارد کنید</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>مقدار (BTC)</Label>
            <Input type="number" placeholder="0.001" />
          </div>
          <div className="space-y-2">
            <Label>قیمت (USDT)</Label>
            <Input type="number" placeholder="50,000" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline">لغو</Button>
          <Button>ثبت سفارش</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const ConfirmationDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive">حذف سفارش</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>حذف سفارش</DialogTitle>
          <DialogDescription>
            آیا از حذف این سفارش اطمینان دارید؟ این عمل قابل بازگشت نیست.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline">لغو</Button>
          <Button variant="destructive">حذف</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
