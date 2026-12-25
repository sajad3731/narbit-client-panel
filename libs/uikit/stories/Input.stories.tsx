import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "@narbit/uikit";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/Input",
  component: Input,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    type: {
      control: "select",
      options: [
        "text",
        "email",
        "password",
        "number",
        "search",
        "tel",
        "url",
        "date",
        "time",
        "datetime-local",
      ],
      description: "Input type",
      defaultValue: "text",
    },
    disabled: {
      control: "boolean",
      description: "Disable input interaction",
      defaultValue: false,
    },
    placeholder: {
      control: "text",
      description: "Placeholder text",
      defaultValue: "",
    },
    value: {
      control: "text",
      description: "Input value",
    },
    defaultValue: {
      control: "text",
      description: "Default input value",
    },
    required: {
      control: "boolean",
      description: "Required field",
      defaultValue: false,
    },
    readOnly: {
      control: "boolean",
      description: "Read-only input",
      defaultValue: false,
    },
    autoFocus: {
      control: "boolean",
      description: "Auto focus on mount",
      defaultValue: false,
    },
    min: {
      control: "number",
      description: "Minimum value (for number type)",
    },
    max: {
      control: "number",
      description: "Maximum value (for number type)",
    },
    step: {
      control: "number",
      description: "Step value (for number type)",
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "مقدار بیت‌کوین را وارد کنید",
    type: "text",
    disabled: false,
    required: false,
    readOnly: false,
    autoFocus: false,
  },
};

export const Types: Story = {
  render: () => (
    <div className="space-y-4 w-80">
      <div className="space-y-2">
        <Label>مقدار</Label>
        <Input type="number" placeholder="0.001 BTC" />
      </div>
      <div className="space-y-2">
        <Label>ایمیل</Label>
        <Input type="email" placeholder="user@example.com" />
      </div>
      <div className="space-y-2">
        <Label>رمز عبور</Label>
        <Input type="password" placeholder="••••••••" />
      </div>
      <div className="space-y-2">
        <Label>جستجو</Label>
        <Input type="search" placeholder="جستجوی ارز..." />
      </div>
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    placeholder: "غیرفعال",
    disabled: true,
  },
};

export const TradingInputs: Story = {
  render: () => (
    <div className="space-y-4 w-80">
      <div className="space-y-2">
        <Label>مقدار خرید</Label>
        <Input type="number" placeholder="0.00" />
      </div>
      <div className="space-y-2">
        <Label>قیمت</Label>
        <Input type="number" placeholder="50,000 USDT" disabled />
      </div>
      <div className="space-y-2">
        <Label>کل مبلغ</Label>
        <Input type="number" placeholder="0.00 USDT" />
      </div>
    </div>
  ),
};
