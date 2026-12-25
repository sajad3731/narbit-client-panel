import type { Meta, StoryObj } from "@storybook/react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@narbit/uikit";
import { Button } from "@narbit/uikit";
import { Input } from "@narbit/uikit";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/Drawer",
  component: Drawer,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button>باز کردن</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>عنوان</DrawerTitle>
          <DrawerDescription>توضیحات</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button>ذخیره</Button>
          <DrawerClose asChild>
            <Button variant="outline">لغو</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

export const TradingDrawer: Story = {
  render: () => (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">ثبت سفارش سریع</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>سفارش خرید</DrawerTitle>
          <DrawerDescription>جزئیات سفارش خود را وارد کنید</DrawerDescription>
        </DrawerHeader>
        <div className="space-y-4 p-4">
          <div className="space-y-2">
            <Label>مقدار (BTC)</Label>
            <Input type="number" placeholder="0.001" />
          </div>
          <div className="space-y-2">
            <Label>قیمت (USDT)</Label>
            <Input type="number" placeholder="50,000" />
          </div>
        </div>
        <DrawerFooter>
          <Button>ثبت سفارش</Button>
          <DrawerClose asChild>
            <Button variant="outline">لغو</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};
