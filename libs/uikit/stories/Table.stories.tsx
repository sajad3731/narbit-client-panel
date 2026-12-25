import type { Meta, StoryObj } from "@storybook/react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@narbit/uikit";
import { Badge } from "@narbit/uikit";

const meta = {
  title: "Components/Table",
  component: Table,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Table>
      <TableCaption>لیست سفارش‌های اخیر</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>زمان</TableHead>
          <TableHead>جفت ارز</TableHead>
          <TableHead>نوع</TableHead>
          <TableHead className="text-right">مقدار</TableHead>
          <TableHead className="text-right">قیمت</TableHead>
          <TableHead>وضعیت</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>۱۴:۳۰</TableCell>
          <TableCell>BTC/USDT</TableCell>
          <TableCell>خرید</TableCell>
          <TableCell className="text-right">۰.۰۰۱</TableCell>
          <TableCell className="text-right">۵۰,۰۰۰</TableCell>
          <TableCell>
            <Badge variant="default">تکمیل شده</Badge>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell>۱۴:۲۵</TableCell>
          <TableCell>ETH/USDT</TableCell>
          <TableCell>فروش</TableCell>
          <TableCell className="text-right">۰.۵</TableCell>
          <TableCell className="text-right">۳,۰۰۰</TableCell>
          <TableCell>
            <Badge variant="secondary">در انتظار</Badge>
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell>۱۴:۲۰</TableCell>
          <TableCell>BNB/USDT</TableCell>
          <TableCell>خرید</TableCell>
          <TableCell className="text-right">۱</TableCell>
          <TableCell className="text-right">۳۵۰</TableCell>
          <TableCell>
            <Badge variant="destructive">لغو شده</Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

export const TradingHistory: Story = {
  render: () => (
    <Table>
      <TableCaption>تاریخچه معاملات</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>تاریخ</TableHead>
          <TableHead>ارز</TableHead>
          <TableHead>نوع</TableHead>
          <TableHead className="text-right">مقدار</TableHead>
          <TableHead className="text-right">قیمت</TableHead>
          <TableHead className="text-right">کل</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>۱۴۰۳/۰۱/۱۵</TableCell>
          <TableCell>BTC</TableCell>
          <TableCell>خرید</TableCell>
          <TableCell className="text-right">۰.۰۰۱ BTC</TableCell>
          <TableCell className="text-right">۵۰,۰۰۰ USDT</TableCell>
          <TableCell className="text-right">۵۰ USDT</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>۱۴۰۳/۰۱/۱۴</TableCell>
          <TableCell>ETH</TableCell>
          <TableCell>فروش</TableCell>
          <TableCell className="text-right">۰.۵ ETH</TableCell>
          <TableCell className="text-right">۳,۰۰۰ USDT</TableCell>
          <TableCell className="text-right">۱,۵۰۰ USDT</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

export const PortfolioTable: Story = {
  render: () => (
    <Table>
      <TableCaption>موجودی کیف پول</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>ارز</TableHead>
          <TableHead className="text-right">موجودی</TableHead>
          <TableHead className="text-right">ارزش (USDT)</TableHead>
          <TableHead className="text-right">تغییر ۲۴h</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>بیت‌کوین</TableCell>
          <TableCell className="text-right">۰.۲۵ BTC</TableCell>
          <TableCell className="text-right">۱۲,۵۰۰</TableCell>
          <TableCell className="text-green-500 text-right">+۲.۵%</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>اتریوم</TableCell>
          <TableCell className="text-right">۲.۵ ETH</TableCell>
          <TableCell className="text-right">۷,۵۰۰</TableCell>
          <TableCell className="text-red-500 text-right">-۱.۲%</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>تتر</TableCell>
          <TableCell className="text-right">۵,۰۰۰ USDT</TableCell>
          <TableCell className="text-right">۵,۰۰۰</TableCell>
          <TableCell className="text-right">۰%</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};
