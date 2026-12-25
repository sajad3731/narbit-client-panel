import type { Meta, StoryObj } from "@storybook/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@narbit/uikit";

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    defaultValue: {
      control: "text",
      description: "Default active tab",
    },
    value: {
      control: "text",
      description: "Controlled active tab",
    },
    onValueChange: {
      action: "valueChanged",
      description: "Tab change handler",
    },
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
      description: "Tab orientation",
      defaultValue: "horizontal",
    },
    activationMode: {
      control: "select",
      options: ["automatic", "manual"],
      description: "Tab activation mode",
      defaultValue: "automatic",
    },
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="buy" className="w-96">
      <TabsList>
        <TabsTrigger value="buy">خرید</TabsTrigger>
        <TabsTrigger value="sell">فروش</TabsTrigger>
        <TabsTrigger value="history">تاریخچه</TabsTrigger>
      </TabsList>
      <TabsContent value="buy">
        <div className="p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">فرم خرید ارز</p>
        </div>
      </TabsContent>
      <TabsContent value="sell">
        <div className="p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">فرم فروش ارز</p>
        </div>
      </TabsContent>
      <TabsContent value="history">
        <div className="p-4 rounded-lg border">
          <p className="text-sm text-muted-foreground">تاریخچه معاملات</p>
        </div>
      </TabsContent>
    </Tabs>
  ),
};

export const TradingTabs: Story = {
  render: () => (
    <Tabs defaultValue="orders" className="max-w-2xl w-full">
      <TabsList>
        <TabsTrigger value="orders">سفارش‌ها</TabsTrigger>
        <TabsTrigger value="positions">موقعیت‌ها</TabsTrigger>
        <TabsTrigger value="history">تاریخچه</TabsTrigger>
        <TabsTrigger value="settings">تنظیمات</TabsTrigger>
      </TabsList>
      <TabsContent value="orders" className="p-4">
        <p>لیست سفارش‌های فعال</p>
      </TabsContent>
      <TabsContent value="positions" className="p-4">
        <p>موقعیت‌های باز</p>
      </TabsContent>
      <TabsContent value="history" className="p-4">
        <p>تاریخچه معاملات</p>
      </TabsContent>
      <TabsContent value="settings" className="p-4">
        <p>تنظیمات معاملاتی</p>
      </TabsContent>
    </Tabs>
  ),
};

export const MarketTabs: Story = {
  render: () => (
    <Tabs defaultValue="spot" className="w-full">
      <TabsList>
        <TabsTrigger value="spot">نقدی</TabsTrigger>
        <TabsTrigger value="futures">آتی</TabsTrigger>
        <TabsTrigger value="margin">مارجین</TabsTrigger>
      </TabsList>
      <TabsContent value="spot" className="p-4">
        <p>معاملات نقدی</p>
      </TabsContent>
      <TabsContent value="futures" className="p-4">
        <p>معاملات آتی</p>
      </TabsContent>
      <TabsContent value="margin" className="p-4">
        <p>معاملات مارجین</p>
      </TabsContent>
    </Tabs>
  ),
};
