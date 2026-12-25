import type { Meta, StoryObj } from "@storybook/react";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemTitle,
} from "@narbit/uikit";
import { Avatar, AvatarFallback } from "@narbit/uikit";
import { Button } from "@narbit/uikit";
import { Badge } from "@narbit/uikit";

const meta = {
  title: "Components/Item",
  component: Item,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ItemGroup>
      <Item>
        <ItemMedia>
          <Avatar>
            <AvatarFallback>BTC</AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          <ItemHeader>
            <ItemTitle>خرید بیت‌کوین</ItemTitle>
            <Badge variant="default">تکمیل شده</Badge>
          </ItemHeader>
          <ItemDescription>۰.۰۰۱ BTC × ۵۰,۰۰۰ USDT</ItemDescription>
          <ItemFooter className="text-sm text-muted-foreground">
            امروز ۱۴:۳۰
          </ItemFooter>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="sm">
            مشاهده
          </Button>
        </ItemActions>
      </Item>
    </ItemGroup>
  ),
};

export const TradingList: Story = {
  render: () => (
    <ItemGroup>
      <Item>
        <ItemMedia>
          <Avatar>
            <AvatarFallback>BTC</AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          <ItemHeader>
            <ItemTitle>خرید بیت‌کوین</ItemTitle>
            <Badge variant="default">فعال</Badge>
          </ItemHeader>
          <ItemDescription>
            مقدار: ۰.۰۰۱ BTC | قیمت: ۵۰,۰۰۰ USDT
          </ItemDescription>
          <ItemFooter className="text-sm text-muted-foreground">
            ثبت شده ۲ ساعت پیش
          </ItemFooter>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="sm">
            ویرایش
          </Button>
        </ItemActions>
      </Item>
      <Item>
        <ItemMedia>
          <Avatar>
            <AvatarFallback>ETH</AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          <ItemHeader>
            <ItemTitle>فروش اتریوم</ItemTitle>
            <Badge variant="secondary">در انتظار</Badge>
          </ItemHeader>
          <ItemDescription>مقدار: ۰.۵ ETH | قیمت: ۳,۰۰۰ USDT</ItemDescription>
          <ItemFooter className="text-sm text-muted-foreground">
            ثبت شده ۱ ساعت پیش
          </ItemFooter>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="sm">
            لغو
          </Button>
        </ItemActions>
      </Item>
    </ItemGroup>
  ),
};
