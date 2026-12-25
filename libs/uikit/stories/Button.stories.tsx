import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "@narbit/uikit";
import { PlusIcon } from "lucide-react";

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "destructive",
        "outline",
        "secondary",
        "ghost",
        "link",
      ],
      description: "Button visual style variant",
      defaultValue: "default",
    },
    size: {
      control: "select",
      options: ["default", "sm", "lg", "icon"],
      description: "Button size",
      defaultValue: "default",
    },
    disabled: {
      control: "boolean",
      description: "Disable button interaction",
      defaultValue: false,
    },
    asChild: {
      control: "boolean",
      description: "Render as child component",
      defaultValue: false,
    },
    type: {
      control: "select",
      options: ["button", "submit", "reset"],
      description: "Button type",
      defaultValue: "button",
    },
    onClick: {
      action: "clicked",
      description: "Click handler",
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "خرید بیت‌کوین",
    variant: "default",
    size: "default",
    disabled: false,
    asChild: false,
    type: "button",
  },
};

export const Variants: Story = {
  render: (args) => (
    <div className="gap-3 flex flex-wrap">
      <Button {...args} variant="default">
        خرید
      </Button>
      <Button {...args} variant="secondary">
        فروش
      </Button>
      <Button {...args} variant="outline">
        تبدیل
      </Button>
      <Button {...args} variant="ghost">
        کیف پول
      </Button>
      <Button {...args} variant="destructive">
        لغو سفارش
      </Button>
      <Button {...args} variant="link">
        مشاهده تراکنش
      </Button>
    </div>
  ),
  args: {
    size: "default",
  },
};

export const Sizes: Story = {
  render: (args) => (
    <div className="gap-3 flex flex-wrap items-center">
      <Button {...args} size="sm">
        سفارش کوچک
      </Button>
      <Button {...args} size="default">
        سفارش عادی
      </Button>
      <Button {...args} size="lg">
        سفارش بزرگ
      </Button>
      <Button {...args} size="icon" aria-label="جستجو">
        🔍
      </Button>
    </div>
  ),
  args: {
    variant: "default",
  },
};

export const Disabled: Story = {
  args: {
    children: "غیرفعال",
    disabled: true,
    variant: "default",
  },
};

export const Interactive: Story = {
  args: {
    children: "ثبت سفارش",
    variant: "default",
    size: "default",
    onClick: () => alert("سفارش ثبت شد"),
  },
};

export const Icon: Story = {
  args: {
    children: <PlusIcon />,
    size: "icon",
  },
};

export const IconLeft: Story = {
  args: {
    children: (
      <>
        <span>ثبت سفارش</span>
        <PlusIcon />
      </>
    ),
  },
};

export const IconRight: Story = {
  args: {
    children: (
      <>
        <PlusIcon />
        ثبت سفارش
      </>
    ),
  },
};
