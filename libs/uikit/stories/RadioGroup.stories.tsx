import type { Meta, StoryObj } from "@storybook/react";
import { RadioGroup, RadioGroupItem } from "@narbit/uikit";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/RadioGroup",
  component: RadioGroup,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    defaultValue: {
      control: "text",
      description: "Default selected value",
    },
    value: {
      control: "text",
      description: "Controlled selected value",
    },
    disabled: {
      control: "boolean",
      description: "Disable radio group",
      defaultValue: false,
    },
    required: {
      control: "boolean",
      description: "Required field",
      defaultValue: false,
    },
    onValueChange: {
      action: "valueChanged",
      description: "Value change handler",
    },
    name: {
      control: "text",
      description: "Radio group name for form submission",
    },
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
      description: "Radio group orientation",
      defaultValue: "vertical",
    },
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <RadioGroup defaultValue="buy">
      <div className="gap-2 flex items-center">
        <RadioGroupItem value="buy" id="buy" />
        <Label htmlFor="buy">خرید</Label>
      </div>
      <div className="gap-2 flex items-center">
        <RadioGroupItem value="sell" id="sell" />
        <Label htmlFor="sell">فروش</Label>
      </div>
    </RadioGroup>
  ),
};

export const TradingType: Story = {
  render: () => (
    <RadioGroup defaultValue="market">
      <div className="space-y-3">
        <div className="gap-2 flex items-center">
          <RadioGroupItem value="market" id="market" />
          <Label htmlFor="market">سفارش بازار</Label>
        </div>
        <div className="gap-2 flex items-center">
          <RadioGroupItem value="limit" id="limit" />
          <Label htmlFor="limit">سفارش محدود</Label>
        </div>
        <div className="gap-2 flex items-center">
          <RadioGroupItem value="stop" id="stop" />
          <Label htmlFor="stop">سفارش توقف</Label>
        </div>
      </div>
    </RadioGroup>
  ),
};

export const Disabled: Story = {
  render: () => (
    <RadioGroup defaultValue="buy" disabled>
      <div className="gap-2 flex items-center">
        <RadioGroupItem value="buy" id="buy-disabled" />
        <Label htmlFor="buy-disabled">خرید</Label>
      </div>
      <div className="gap-2 flex items-center">
        <RadioGroupItem value="sell" id="sell-disabled" />
        <Label htmlFor="sell-disabled">فروش</Label>
      </div>
    </RadioGroup>
  ),
};
