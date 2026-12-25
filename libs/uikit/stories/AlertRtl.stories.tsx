import type { Meta, StoryObj } from "@storybook/react";
import {
  AlertRtl,
  AlertRtlAction,
  AlertRtlBody,
  AlertRtlClose,
  AlertRtlDescription,
  AlertRtlIcon,
  AlertRtlTitle,
  type AlertRtlVariant,
} from "@narbit/uikit";
import { CircleAlert, Info, Terminal } from "lucide-react";

const ICONS = {
  default: Terminal,
  destructive: CircleAlert,
  warning: CircleAlert,
  info: Info,
} satisfies Record<AlertRtlVariant, typeof Info>;

function Example({
  variant,
  action,
  close,
  title = true,
  description = true,
}: {
  variant: AlertRtlVariant;
  action?: boolean;
  close?: boolean;
  title?: boolean;
  description?: boolean;
}) {
  const Icon = ICONS[variant];
  return (
    <AlertRtl variant={variant} className="w-[391px]">
      <AlertRtlIcon>
        <Icon />
      </AlertRtlIcon>
      <AlertRtlBody>
        {title ? <AlertRtlTitle>هشدار</AlertRtlTitle> : null}
        {description ? (
          <AlertRtlDescription>توضیحات اینجا درست نیست!</AlertRtlDescription>
        ) : null}
      </AlertRtlBody>
      {action ? <AlertRtlAction>مشاهده جزئیات</AlertRtlAction> : null}
      {close ? <AlertRtlClose /> : null}
    </AlertRtl>
  );
}

const meta = {
  title: "Components/AlertRtl",
  component: AlertRtl,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof AlertRtl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Example variant="default" />,
};

export const Destructive: Story = {
  render: () => <Example variant="destructive" />,
};

export const Warning: Story = {
  render: () => <Example variant="warning" />,
};

export const Info_: Story = {
  name: "Info",
  render: () => <Example variant="info" />,
};

export const WithAction: Story = {
  render: () => <Example variant="info" action />,
};

export const WithClose: Story = {
  render: () => <Example variant="warning" close />,
};

export const WithActionAndClose: Story = {
  render: () => <Example variant="destructive" action close />,
};

export const TitleOnly: Story = {
  render: () => <Example variant="info" description={false} action close />,
};

export const DescriptionOnly: Story = {
  render: () => <Example variant="info" title={false} action close />,
};
