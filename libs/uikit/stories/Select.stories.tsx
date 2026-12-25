import type { Meta, StoryObj } from "@storybook/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@narbit/uikit";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/Select",
  component: Select,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    disabled: {
      control: "boolean",
      description: "Disable select interaction",
      defaultValue: false,
    },
    defaultValue: {
      control: "text",
      description: "Default selected value",
    },
    value: {
      control: "text",
      description: "Controlled selected value",
    },
    onValueChange: {
      action: "valueChanged",
      description: "Value change handler",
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
    name: {
      control: "text",
      description: "Select name for form submission",
    },
    required: {
      control: "boolean",
      description: "Required field",
      defaultValue: false,
    },
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Select>
      <SelectTrigger className="w-64">
        <SelectValue placeholder="انتخاب ارز" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="btc">بیت‌کوین (BTC)</SelectItem>
        <SelectItem value="eth">اتریوم (ETH)</SelectItem>
        <SelectItem value="usdt">تتر (USDT)</SelectItem>
        <SelectItem value="bnb">بایننس کوین (BNB)</SelectItem>
      </SelectContent>
    </Select>
  ),
};

export const WithLabel: Story = {
  render: () => (
    <div className="space-y-2 w-64">
      <Label>انتخاب جفت ارز</Label>
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="انتخاب کنید" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="btc-usdt">BTC/USDT</SelectItem>
          <SelectItem value="eth-usdt">ETH/USDT</SelectItem>
          <SelectItem value="bnb-usdt">BNB/USDT</SelectItem>
          <SelectItem value="btc-eth">BTC/ETH</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Select disabled>
      <SelectTrigger className="w-64">
        <SelectValue placeholder="غیرفعال" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="btc">بیت‌کوین</SelectItem>
      </SelectContent>
    </Select>
  ),
};

export const TradingPairs: Story = {
  render: () => (
    <div className="space-y-4 w-64">
      <div className="space-y-2">
        <Label>ارز پایه</Label>
        <Select defaultValue="btc">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="btc">بیت‌کوین (BTC)</SelectItem>
            <SelectItem value="eth">اتریوم (ETH)</SelectItem>
            <SelectItem value="usdt">تتر (USDT)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>ارز متقابل</Label>
        <Select defaultValue="usdt">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="usdt">تتر (USDT)</SelectItem>
            <SelectItem value="btc">بیت‌کوین (BTC)</SelectItem>
            <SelectItem value="eth">اتریوم (ETH)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  ),
};
