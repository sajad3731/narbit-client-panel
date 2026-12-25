import type { Meta, StoryObj } from "@storybook/react";
import { Kbd, KbdGroup } from "@narbit/uikit";

const meta = {
  title: "Components/Kbd",
  component: Kbd,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <KbdGroup>
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  ),
};

export const Shortcuts: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="gap-2 flex items-center">
        <span className="text-sm">جستجو:</span>
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </div>
      <div className="gap-2 flex items-center">
        <span className="text-sm">ثبت سفارش:</span>
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>Enter</Kbd>
        </KbdGroup>
      </div>
      <div className="gap-2 flex items-center">
        <span className="text-sm">لغو:</span>
        <KbdGroup>
          <Kbd>Esc</Kbd>
        </KbdGroup>
      </div>
    </div>
  ),
};

export const TradingShortcuts: Story = {
  render: () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm">خرید سریع</span>
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>B</Kbd>
        </KbdGroup>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm">فروش سریع</span>
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>S</Kbd>
        </KbdGroup>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm">باز کردن منو</span>
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>M</Kbd>
        </KbdGroup>
      </div>
    </div>
  ),
};
