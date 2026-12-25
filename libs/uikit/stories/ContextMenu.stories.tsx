import type { Meta, StoryObj } from "@storybook/react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@narbit/uikit";
import { Card, CardContent } from "@narbit/uikit";

const meta = {
  title: "Components/ContextMenu",
  component: ContextMenu,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger className="rounded-lg p-10 w-full border border-dashed text-center">
        راست کلیک کنید
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem>کپی</ContextMenuItem>
        <ContextMenuItem>چسباندن</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem>حذف</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
};

export const TradingContextMenu: Story = {
  render: () => (
    <ContextMenu>
      <ContextMenuTrigger>
        <Card className="w-80">
          <CardContent className="p-4">
            <div className="flex justify-between">
              <div>
                <p className="font-medium">سفارش خرید</p>
                <p className="text-sm text-muted-foreground">۰.۰۰۱ BTC</p>
              </div>
              <span className="text-sm">۵۰,۰۰۰ USDT</span>
            </div>
          </CardContent>
        </Card>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuLabel>عملیات</ContextMenuLabel>
        <ContextMenuItem>ویرایش سفارش</ContextMenuItem>
        <ContextMenuItem>کپی اطلاعات</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem>مشاهده جزئیات</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem className="text-destructive">
          لغو سفارش
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
};
