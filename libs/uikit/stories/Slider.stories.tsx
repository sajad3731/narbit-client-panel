import type { Meta, StoryObj } from "@storybook/react";
import { Slider } from "@narbit/uikit";
import { useState } from "react";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/Slider",
  component: Slider,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    defaultValue: {
      control: "object",
      description: "Default value array",
      defaultValue: [50],
    },
    value: {
      control: "object",
      description: "Controlled value array",
    },
    max: {
      control: { type: "number", min: 0, step: 1 },
      description: "Maximum value",
      defaultValue: 100,
    },
    min: {
      control: { type: "number", min: 0, step: 1 },
      description: "Minimum value",
      defaultValue: 0,
    },
    step: {
      control: { type: "number", min: 0.01, step: 0.01 },
      description: "Step value",
      defaultValue: 1,
    },
    disabled: {
      control: "boolean",
      description: "Disable slider interaction",
      defaultValue: false,
    },
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
      description: "Slider orientation",
      defaultValue: "horizontal",
    },
    onValueChange: {
      action: "valueChanged",
      description: "Value change handler",
    },
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    defaultValue: [50],
    max: 100,
    min: 0,
    step: 1,
    disabled: false,
    orientation: "horizontal",
  },
};

export const WithLabel: Story = {
  render: () => {
    const [value, setValue] = useState([50]);
    return (
      <div className="space-y-2 w-80">
        <Label>مقدار سرمایه‌گذاری</Label>
        <Slider value={value} onValueChange={setValue} max={10000} step={100} />
        <div className="text-sm text-muted-foreground">
          {value[0].toLocaleString()} USDT
        </div>
      </div>
    );
  },
};

export const TradingSlider: Story = {
  render: () => {
    const [price, setPrice] = useState([50000]);
    const [amount, setAmount] = useState([0.001]);
    return (
      <div className="space-y-6 w-96">
        <div className="space-y-2">
          <Label>قیمت خرید (USDT)</Label>
          <Slider
            value={price}
            onValueChange={setPrice}
            min={40000}
            max={60000}
            step={100}
          />
          <div className="text-sm font-medium">
            {price[0].toLocaleString()} USDT
          </div>
        </div>
        <div className="space-y-2">
          <Label>مقدار (BTC)</Label>
          <Slider
            value={amount}
            onValueChange={setAmount}
            min={0}
            max={0.1}
            step={0.001}
          />
          <div className="text-sm font-medium">{amount[0]} BTC</div>
        </div>
        <div className="p-4 rounded-lg border">
          <div className="text-sm text-muted-foreground">کل مبلغ</div>
          <div className="text-lg font-bold">
            {(price[0] * amount[0]).toLocaleString()} USDT
          </div>
        </div>
      </div>
    );
  },
};

export const Range: Story = {
  render: () => {
    const [range, setRange] = useState([20, 80]);
    return (
      <div className="space-y-2 w-80">
        <Label>محدوده قیمت</Label>
        <Slider value={range} onValueChange={setRange} max={100} step={1} />
        <div className="text-sm text-muted-foreground">
          از {range[0]} تا {range[1]} USDT
        </div>
      </div>
    );
  },
};
