import type { Meta, StoryObj } from "@storybook/react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@narbit/uikit";
import { Button } from "@narbit/uikit";

const meta = {
  title: "Components/Empty",
  component: Empty,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>هیچ موردی یافت نشد</EmptyTitle>
        <EmptyDescription>هیچ سفارشی در حال حاضر وجود ندارد.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>ایجاد سفارش</Button>
      </EmptyContent>
    </Empty>
  ),
};

export const NoOrders: Story = {
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>سفارش فعالی وجود ندارد</EmptyTitle>
        <EmptyDescription>
          برای شروع معامله، اولین سفارش خود را ثبت کنید.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>ثبت سفارش خرید</Button>
      </EmptyContent>
    </Empty>
  ),
};

export const NoTransactions: Story = {
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>تاریخچه معاملات خالی است</EmptyTitle>
        <EmptyDescription>
          پس از انجام اولین معامله، تاریخچه اینجا نمایش داده می‌شود.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline">شروع معامله</Button>
      </EmptyContent>
    </Empty>
  ),
};

export const NoResults: Story = {
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>نتیجه‌ای یافت نشد</EmptyTitle>
        <EmptyDescription>
          لطفاً کلمات کلیدی جستجو را تغییر دهید و دوباره تلاش کنید.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline">پاک کردن فیلترها</Button>
      </EmptyContent>
    </Empty>
  ),
};
