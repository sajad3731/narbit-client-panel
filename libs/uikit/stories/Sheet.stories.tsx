import type { Meta, StoryObj } from "@storybook/react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@narbit/uikit";
import { Button } from "@narbit/uikit";
import { Input } from "@narbit/uikit";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/Sheet",
  component: Sheet,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    side: {
      control: "select",
      options: ["top", "right", "bottom", "left"],
      description: "Sheet side position",
      defaultValue: "right",
    },
    open: {
      control: "boolean",
      description: "Controlled open state",
    },
    defaultOpen: {
      control: "boolean",
      description: "Default open state",
      defaultValue: false,
    },
    onOpenChange: {
      action: "openChanged",
      description: "Open state change handler",
    },
    modal: {
      control: "boolean",
      description: "Modal behavior",
      defaultValue: true,
    },
  },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button>باز کردن</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>عنوان</SheetTitle>
          <SheetDescription>توضیحات</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  ),
};

export const TradingSheet: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">تنظیمات معامله</Button>
      </SheetTrigger>
      <SheetContent side="right" className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>تنظیمات معامله</SheetTitle>
          <SheetDescription>تنظیمات سفارش خود را تغییر دهید</SheetDescription>
        </SheetHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>مقدار</Label>
            <Input type="number" placeholder="0.001" />
          </div>
          <div className="space-y-2">
            <Label>قیمت</Label>
            <Input type="number" placeholder="50,000" />
          </div>
          <div className="space-y-2">
            <Label>نوع سفارش</Label>
            <Input placeholder="بازار" />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  ),
};

export const SidePositions: Story = {
  render: () => (
    <div className="gap-4 flex">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline">راست</Button>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>از سمت راست</SheetTitle>
          </SheetHeader>
        </SheetContent>
      </Sheet>
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline">چپ</Button>
        </SheetTrigger>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>از سمت چپ</SheetTitle>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    </div>
  ),
};
