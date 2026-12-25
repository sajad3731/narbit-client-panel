import type { Meta, StoryObj } from "@storybook/react";
import { Checkbox } from "@narbit/uikit";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    checked: {
      control: "boolean",
      description: "Checked state",
      defaultValue: false,
    },
    defaultChecked: {
      control: "boolean",
      description: "Default checked state",
      defaultValue: false,
    },
    disabled: {
      control: "boolean",
      description: "Disable checkbox interaction",
      defaultValue: false,
    },
    required: {
      control: "boolean",
      description: "Required field",
      defaultValue: false,
    },
    onCheckedChange: {
      action: "checkedChanged",
      description: "Checked state change handler",
    },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="space-x-2 flex items-center space-x-reverse">
      <Checkbox {...args} id="terms" />
      <Label htmlFor="terms">قوانین و مقررات را می‌پذیرم</Label>
    </div>
  ),
  args: {
    checked: false,
    defaultChecked: false,
    disabled: false,
    required: false,
  },
};

export const Checked: Story = {
  render: () => (
    <div className="space-x-2 flex items-center space-x-reverse">
      <Checkbox id="checked" defaultChecked />
      <Label htmlFor="checked">اعلان‌های قیمت فعال است</Label>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="space-y-3">
      <div className="gap-2 flex items-center">
        <Checkbox id="disabled" disabled />
        <Label htmlFor="disabled">غیرفعال</Label>
      </div>
      <div className="gap-2 flex items-center">
        <Checkbox id="disabled-checked" disabled defaultChecked />
        <Label htmlFor="disabled-checked">غیرفعال (تأیید شده)</Label>
      </div>
    </div>
  ),
};

export const TradingOptions: Story = {
  render: () => (
    <div className="space-y-3">
      <div className="gap-2 flex items-center">
        <Checkbox id="stop-loss" />
        <Label htmlFor="stop-loss">فعال‌سازی حد ضرر</Label>
      </div>
      <div className="gap-2 flex items-center">
        <Checkbox id="take-profit" />
        <Label htmlFor="take-profit">فعال‌سازی حد سود</Label>
      </div>
      <div className="gap-2 flex items-center">
        <Checkbox id="notifications" defaultChecked />
        <Label htmlFor="notifications">دریافت اعلان‌های معاملاتی</Label>
      </div>
    </div>
  ),
};
