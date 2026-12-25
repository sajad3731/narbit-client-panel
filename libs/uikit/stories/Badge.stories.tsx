import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "@narbit/uikit";

const meta = {
  title: "Components/Badge",
  component: Badge,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "destructive", "outline"],
      description: "Badge visual style variant",
      defaultValue: "default",
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "فعال",
    variant: "default",
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="gap-2 flex flex-wrap">
      <Badge {...args} variant="default">
        در حال انجام
      </Badge>
      <Badge {...args} variant="secondary">
        تکمیل شده
      </Badge>
      <Badge {...args} variant="destructive">
        لغو شده
      </Badge>
      <Badge {...args} variant="outline">
        در انتظار
      </Badge>
    </div>
  ),
};

export const TradingStatus: Story = {
  render: () => (
    <div className="gap-2 flex flex-wrap">
      <Badge variant="default">خرید موفق</Badge>
      <Badge variant="secondary">فروش موفق</Badge>
      <Badge variant="destructive">خطا در تراکنش</Badge>
      <Badge variant="outline">در حال پردازش</Badge>
    </div>
  ),
};

export const WithText: Story = {
  render: () => (
    <div className="space-y-2">
      <p className="text-sm">
        وضعیت حساب: <Badge variant="default">تأیید شده</Badge>
      </p>
      <p className="text-sm">
        موجودی: <Badge variant="secondary">کافی</Badge>
      </p>
      <p className="text-sm">
        هشدار: <Badge variant="destructive">کمبود موجودی</Badge>
      </p>
    </div>
  ),
};
