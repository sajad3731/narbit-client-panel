import type { Meta, StoryObj } from "@storybook/react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@narbit/uikit";
import { Button } from "@narbit/uikit";
import { useState } from "react";

const meta = {
  title: "Components/Collapsible",
  component: Collapsible,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    open: {
      control: "boolean",
      description: "Open state",
      defaultValue: false,
    },
    defaultOpen: {
      control: "boolean",
      description: "Default open state",
      defaultValue: false,
    },
    disabled: {
      control: "boolean",
      description: "Disable collapsible",
      defaultValue: false,
    },
    onOpenChange: {
      action: "openChanged",
      description: "Open state change handler",
    },
  },
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Collapsible open={open} onOpenChange={setOpen} className="w-96">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold">فیلترهای پیشرفته</h4>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm">
              {open ? "بستن" : "باز کردن"}
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="space-y-2 mt-4">
          <p className="text-sm text-muted-foreground">
            فیلترهای اضافی برای جستجوی دقیق‌تر
          </p>
        </CollapsibleContent>
      </Collapsible>
    );
  },
};

export const TradingFilters: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="w-96 rounded-lg p-4 border"
      >
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-medium">فیلترهای معاملاتی</h4>
            <p className="text-sm text-muted-foreground">فیلترهای ذخیره شده</p>
          </div>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="sm">
              {open ? "مخفی" : "نمایش"}
            </Button>
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="mt-4 space-y-2">
          <Button variant="outline" className="w-full justify-start">
            سفارش‌های باز
          </Button>
          <Button variant="outline" className="w-full justify-start">
            سفارش‌های تکمیل شده
          </Button>
          <Button variant="outline" className="w-full justify-start">
            سفارش‌های لغو شده
          </Button>
        </CollapsibleContent>
      </Collapsible>
    );
  },
};

export const OpenByDefault: Story = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <Collapsible open={open} onOpenChange={setOpen} className="w-96">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="w-full justify-between">
            <span>جزئیات معامله</span>
            <span>{open ? "▼" : "▶"}</span>
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 space-y-2">
          <div className="text-sm">
            <p>مقدار: ۰.۰۰۱ BTC</p>
            <p>قیمت: ۵۰,۰۰۰ USDT</p>
            <p>کل: ۵۰ USDT</p>
          </div>
        </CollapsibleContent>
      </Collapsible>
    );
  },
};
