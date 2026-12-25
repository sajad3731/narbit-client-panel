import type { Meta, StoryObj } from "@storybook/react";
import { Toggle } from "@narbit/uikit";

const meta = {
  title: "Components/Toggle",
  component: Toggle,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    pressed: {
      control: "boolean",
      description: "Pressed state",
      defaultValue: false,
    },
    defaultPressed: {
      control: "boolean",
      description: "Default pressed state",
      defaultValue: false,
    },
    disabled: {
      control: "boolean",
      description: "Disable toggle",
      defaultValue: false,
    },
    onPressedChange: {
      action: "pressedChanged",
      description: "Pressed state change handler",
    },
    size: {
      control: "select",
      options: ["default", "sm", "lg"],
      description: "Toggle size",
      defaultValue: "default",
    },
    variant: {
      control: "select",
      options: ["default", "outline"],
      description: "Toggle variant",
      defaultValue: "default",
    },
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    pressed: false,
    defaultPressed: false,
    disabled: false,
    size: "default",
    variant: "default",
  },
  render: (args) => (
    <Toggle {...args} aria-label="تغییر">
      A
    </Toggle>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div className="gap-2 flex">
      <Toggle aria-label="پررنگ" defaultPressed>
        <strong>B</strong>
      </Toggle>
      <Toggle aria-label="ایتالیک">
        <em>I</em>
      </Toggle>
      <Toggle aria-label="زیرخط">
        <u>U</u>
      </Toggle>
    </div>
  ),
};

export const TradingToggles: Story = {
  render: () => (
    <div className="gap-2 flex">
      <Toggle aria-label="خرید" defaultPressed>
        خرید
      </Toggle>
      <Toggle aria-label="فروش">فروش</Toggle>
      <Toggle aria-label="تبدیل">تبدیل</Toggle>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="gap-2 flex">
      <Toggle aria-label="فعال" defaultPressed>
        فعال
      </Toggle>
      <Toggle aria-label="غیرفعال" disabled>
        غیرفعال
      </Toggle>
    </div>
  ),
};
