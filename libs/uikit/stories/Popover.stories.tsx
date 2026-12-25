import type { Meta, StoryObj } from "@storybook/react";
import { Popover, PopoverContent, PopoverTrigger } from "@narbit/uikit";
import { Button } from "@narbit/uikit";
import { Input } from "@narbit/uikit";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/Popover",
  component: Popover,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">باز کردن</Button>
      </PopoverTrigger>
      <PopoverContent>
        <p>محتوای پاپ‌اور</p>
      </PopoverContent>
    </Popover>
  ),
};

export const TradingPopover: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">افزودن یادداشت</Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="space-y-4">
          <div>
            <h4 className="font-medium mb-2">یادداشت معامله</h4>
            <Input placeholder="یادداشت خود را بنویسید..." />
          </div>
          <Button size="sm" className="w-full">
            ذخیره
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  ),
};

export const QuickAction: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          ⚡
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64">
        <div className="space-y-2">
          <Button variant="ghost" className="w-full justify-start">
            خرید سریع
          </Button>
          <Button variant="ghost" className="w-full justify-start">
            فروش سریع
          </Button>
          <Button variant="ghost" className="w-full justify-start">
            تبدیل فوری
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  ),
};
