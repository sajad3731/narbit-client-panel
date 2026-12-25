import type { Meta, StoryObj } from "@storybook/react";
import { Textarea } from "@narbit/uikit";
import { Label } from "@narbit/uikit";

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    disabled: {
      control: "boolean",
      description: "Disable textarea interaction",
      defaultValue: false,
    },
    placeholder: {
      control: "text",
      description: "Placeholder text",
      defaultValue: "",
    },
    rows: {
      control: { type: "number", min: 1, max: 20, step: 1 },
      description: "Number of rows",
      defaultValue: 4,
    },
    value: {
      control: "text",
      description: "Textarea value",
    },
    defaultValue: {
      control: "text",
      description: "Default textarea value",
    },
    required: {
      control: "boolean",
      description: "Required field",
      defaultValue: false,
    },
    readOnly: {
      control: "boolean",
      description: "Read-only textarea",
      defaultValue: false,
    },
    autoFocus: {
      control: "boolean",
      description: "Auto focus on mount",
      defaultValue: false,
    },
    maxLength: {
      control: { type: "number", min: 0 },
      description: "Maximum character length",
    },
    minLength: {
      control: { type: "number", min: 0 },
      description: "Minimum character length",
    },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "یادداشت خود را وارد کنید...",
    rows: 4,
    disabled: false,
    required: false,
    readOnly: false,
    autoFocus: false,
  },
};

export const WithLabel: Story = {
  render: () => (
    <div className="space-y-2 w-96">
      <Label>یادداشت معامله</Label>
      <Textarea
        placeholder="یادداشت‌های مربوط به این معامله را اینجا بنویسید..."
        rows={4}
      />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    placeholder: "غیرفعال",
    disabled: true,
    rows: 4,
  },
};

export const TradingNotes: Story = {
  render: () => (
    <div className="space-y-4 w-96">
      <div className="space-y-2">
        <Label>یادداشت سفارش</Label>
        <Textarea placeholder="دلیل ثبت این سفارش را بنویسید..." rows={3} />
      </div>
      <div className="space-y-2">
        <Label>توضیحات تراکنش</Label>
        <Textarea
          placeholder="هر گونه توضیح اضافی در مورد این تراکنش..."
          rows={5}
        />
      </div>
    </div>
  ),
};
