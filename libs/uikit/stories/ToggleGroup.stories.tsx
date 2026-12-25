import type { Meta, StoryObj } from "@storybook/react";
import { ToggleGroup, ToggleGroupItem } from "@narbit/uikit";

const meta = {
  title: "Components/ToggleGroup",
  component: ToggleGroup,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    type: {
      control: "select",
      options: ["single", "multiple"],
      description: "Toggle group type",
      defaultValue: "single",
    },
    value: {
      control: "text",
      description: "Controlled value (for single type)",
    },
    defaultValue: {
      control: "text",
      description: "Default value (for single type)",
    },
    disabled: {
      control: "boolean",
      description: "Disable toggle group",
      defaultValue: false,
    },
    onValueChange: {
      action: "valueChanged",
      description: "Value change handler",
    },
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  render: () => (
    <ToggleGroup type="single" defaultValue="buy">
      <ToggleGroupItem value="buy" aria-label="خرید">
        خرید
      </ToggleGroupItem>
      <ToggleGroupItem value="sell" aria-label="فروش">
        فروش
      </ToggleGroupItem>
      <ToggleGroupItem value="convert" aria-label="تبدیل">
        تبدیل
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Multiple: Story = {
  render: () => (
    <ToggleGroup type="multiple" defaultValue={["bold", "italic"]}>
      <ToggleGroupItem value="bold" aria-label="پررنگ">
        <strong>B</strong>
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="ایتالیک">
        <em>I</em>
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="زیرخط">
        <u>U</u>
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const TradingTypes: Story = {
  render: () => (
    <ToggleGroup type="single" defaultValue="market">
      <ToggleGroupItem value="market" aria-label="بازار">
        بازار
      </ToggleGroupItem>
      <ToggleGroupItem value="limit" aria-label="محدود">
        محدود
      </ToggleGroupItem>
      <ToggleGroupItem value="stop" aria-label="توقف">
        توقف
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};
