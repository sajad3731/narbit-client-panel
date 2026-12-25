import type { Meta, StoryObj } from "@storybook/react";
import { Avatar, AvatarFallback, AvatarImage } from "@narbit/uikit";

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Avatar>
      <AvatarImage src="https://i.pravatar.cc/150?img=1" alt="کاربر" />
      <AvatarFallback>کاربر</AvatarFallback>
    </Avatar>
  ),
};

export const WithFallback: Story = {
  render: () => (
    <Avatar>
      <AvatarFallback>BTC</AvatarFallback>
    </Avatar>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="gap-4 flex items-center">
      <Avatar className="h-8 w-8">
        <AvatarFallback>SM</AvatarFallback>
      </Avatar>
      <Avatar className="h-12 w-12">
        <AvatarFallback>MD</AvatarFallback>
      </Avatar>
      <Avatar className="h-16 w-16">
        <AvatarFallback>LG</AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const TradingAvatars: Story = {
  render: () => (
    <div className="gap-4 flex items-center">
      <Avatar>
        <AvatarImage src="https://i.pravatar.cc/150?img=1" alt="معامله‌گر" />
        <AvatarFallback>معامله‌گر</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>BTC</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>ETH</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>USDT</AvatarFallback>
      </Avatar>
    </div>
  ),
};
