import type { Meta, StoryObj } from "@storybook/react";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@narbit/uikit";

const meta = {
  title: "Components/Menubar",
  component: Menubar,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Menubar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>فایل</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>جدید</MenubarItem>
          <MenubarItem>باز کردن</MenubarItem>
          <MenubarSeparator />
          <MenubarItem>خروج</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>ویرایش</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>بازگردانی</MenubarItem>
          <MenubarItem>تکرار</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
};

export const TradingMenubar: Story = {
  render: () => (
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>معاملات</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>خرید</MenubarItem>
          <MenubarItem>فروش</MenubarItem>
          <MenubarSeparator />
          <MenubarItem>تبدیل</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>کیف پول</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>واریز</MenubarItem>
          <MenubarItem>برداشت</MenubarItem>
          <MenubarSeparator />
          <MenubarItem>تاریخچه</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>تنظیمات</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>پروفایل</MenubarItem>
          <MenubarItem>امنیت</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
  ),
};
