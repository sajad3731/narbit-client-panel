import type { Meta, StoryObj } from "@storybook/react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@narbit/uikit";
import { Button } from "@narbit/uikit";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline">هاور کنید</Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>این یک راهنمای ابزار است</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
};

export const TradingTooltips: Story = {
  render: () => (
    <TooltipProvider>
      <div className="gap-4 flex">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon">
              💰
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>موجودی کیف پول</p>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon">
              📊
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>نمودار قیمت</p>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon">
              ⚙️
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>تنظیمات معاملاتی</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  ),
};

export const InfoTooltip: Story = {
  render: () => (
    <TooltipProvider>
      <div className="gap-2 flex items-center">
        <span>کارمزد معامله</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-4 w-4">
              ?
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>کارمزد معامله ۰.۱٪ از مبلغ معامله است</p>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  ),
};
