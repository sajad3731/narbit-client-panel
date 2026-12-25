import type { Meta, StoryObj } from "@storybook/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@narbit/uikit";
import { Button } from "@narbit/uikit";

const meta = {
  title: "Components/DropdownMenu",
  component: DropdownMenu,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof DropdownMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">منو</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>گزینه ۱</DropdownMenuItem>
        <DropdownMenuItem>گزینه ۲</DropdownMenuItem>
        <DropdownMenuItem>گزینه ۳</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const TradingMenu: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">عملیات</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>سفارش</DropdownMenuLabel>
        <DropdownMenuItem>ویرایش سفارش</DropdownMenuItem>
        <DropdownMenuItem>لغو سفارش</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>تراکنش</DropdownMenuLabel>
        <DropdownMenuItem>مشاهده جزئیات</DropdownMenuItem>
        <DropdownMenuItem>دانلود فاکتور</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive">حذف</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const UserMenu: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost">حساب کاربری</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>حساب من</DropdownMenuLabel>
        <DropdownMenuItem>پروفایل</DropdownMenuItem>
        <DropdownMenuItem>کیف پول</DropdownMenuItem>
        <DropdownMenuItem>تنظیمات</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>خروج</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
