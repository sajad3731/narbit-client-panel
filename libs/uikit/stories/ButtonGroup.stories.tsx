import type { Meta, StoryObj } from "@storybook/react";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@narbit/uikit";
import { Button } from "@narbit/uikit";
import { Bold, Italic, Underline } from "lucide-react";

const meta = {
  title: "Components/ButtonGroup",
  component: ButtonGroup,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <ButtonGroup>
      <Button size="sm" variant="ghost">
        <Bold className="h-4 w-4" />
      </Button>
      <Button size="sm" variant="ghost">
        <Italic className="h-4 w-4" />
      </Button>
      <Button size="sm" variant="ghost">
        <Underline className="h-4 w-4" />
      </Button>
      <ButtonGroupSeparator />
      <ButtonGroupText>۱.۰x</ButtonGroupText>
    </ButtonGroup>
  ),
};

export const TradingActions: Story = {
  render: () => (
    <ButtonGroup>
      <Button size="sm" variant="outline">
        خرید
      </Button>
      <Button size="sm" variant="outline">
        فروش
      </Button>
      <ButtonGroupSeparator />
      <Button size="sm">تبدیل</Button>
    </ButtonGroup>
  ),
};

export const WithSeparators: Story = {
  render: () => (
    <ButtonGroup>
      <Button size="sm" variant="ghost">
        BTC
      </Button>
      <Button size="sm" variant="ghost">
        ETH
      </Button>
      <ButtonGroupSeparator />
      <Button size="sm" variant="ghost">
        USDT
      </Button>
      <ButtonGroupSeparator />
      <Button size="sm">همه</Button>
    </ButtonGroup>
  ),
};
