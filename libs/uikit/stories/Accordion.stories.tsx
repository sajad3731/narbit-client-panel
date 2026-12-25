import type { Meta, StoryObj } from "@storybook/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@narbit/uikit";

const meta = {
  title: "Components/Accordion",
  component: Accordion,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    type: {
      control: "select",
      options: ["single", "multiple"],
      description: "Accordion type",
      defaultValue: "single",
    },
    collapsible: {
      control: "boolean",
      description: "Allow collapsing all items",
      defaultValue: false,
    },
    defaultValue: {
      control: "text",
      description: "Default open item value (for single type)",
    },
    value: {
      control: "text",
      description: "Controlled open item value",
    },
    onValueChange: {
      action: "valueChanged",
      description: "Value change handler",
    },
    disabled: {
      control: "boolean",
      description: "Disable accordion",
      defaultValue: false,
    },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Accordion type="single" collapsible className="w-96">
      <AccordionItem value="item-1">
        <AccordionTrigger>سوال اول</AccordionTrigger>
        <AccordionContent>
          پاسخ به سوال اول اینجا قرار می‌گیرد.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>سوال دوم</AccordionTrigger>
        <AccordionContent>
          پاسخ به سوال دوم اینجا قرار می‌گیرد.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const Multiple: Story = {
  render: () => (
    <Accordion type="multiple" className="w-96">
      <AccordionItem value="trading">
        <AccordionTrigger>معاملات</AccordionTrigger>
        <AccordionContent>
          <div className="space-y-2">
            <p>سفارش‌های فعال: ۳</p>
            <p>سفارش‌های تکمیل شده: ۱۲</p>
          </div>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="wallet">
        <AccordionTrigger>کیف پول</AccordionTrigger>
        <AccordionContent>
          <div className="space-y-2">
            <p>موجودی کل: ۱۲,۵۰۰ USDT</p>
            <p>در دست بررسی: ۵۰۰ USDT</p>
          </div>
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="settings">
        <AccordionTrigger>تنظیمات</AccordionTrigger>
        <AccordionContent>
          <p>تنظیمات معاملاتی و اعلان‌ها</p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const TradingFAQ: Story = {
  render: () => (
    <Accordion type="single" collapsible className="w-96">
      <AccordionItem value="fee">
        <AccordionTrigger>کارمزد معاملات چقدر است؟</AccordionTrigger>
        <AccordionContent>
          کارمزد معاملات ۰.۱٪ از مبلغ معامله است. این کارمزد از موجودی شما کسر
          می‌شود.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="withdraw">
        <AccordionTrigger>چگونه می‌توانم برداشت کنم؟</AccordionTrigger>
        <AccordionContent>
          برای برداشت، به بخش کیف پول بروید و گزینه برداشت را انتخاب کنید. حداقل
          مبلغ برداشت ۱۰ USDT است.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="security">
        <AccordionTrigger>امنیت حساب چگونه است؟</AccordionTrigger>
        <AccordionContent>
          ما از رمزنگاری پیشرفته و احراز هویت دو مرحله‌ای برای محافظت از حساب
          شما استفاده می‌کنیم.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};
