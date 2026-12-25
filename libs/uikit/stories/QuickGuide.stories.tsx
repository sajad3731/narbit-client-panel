import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button, QuickGuide, type QuickGuideStep } from "@narbit/uikit";

const svg = (bg: string, fg: string, label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="324" height="180"><rect width="324" height="180" fill="${bg}"/><text x="162" y="100" font-size="32" text-anchor="middle" fill="${fg}">${label}</text></svg>`
  )}`;

const steps: QuickGuideStep[] = [1, 2, 3].map((n) => ({
  title: `گام ${n}`,
  description:
    "با ثبت‌نام و احراز هویت، وارد طرح رشد ثروت شوید و از مزایای آن بهره‌مند شوید.",
  image: {
    light: svg("#f4f4f5", "#18181b", `light ${n}`),
    dark: svg("#27272a", "#fafafa", `dark ${n}`),
    alt: `step ${n}`,
  },
}));

const meta = {
  title: "Components/QuickGuide",
  component: QuickGuide,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof QuickGuide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstVisit: Story = {
  args: { steps, headerTitle: "طرح رشد ثروت", storageKey: "quick-guide-story" },
  render: (args) => {
    const [events, setEvents] = React.useState<string[]>([]);
    const log = (name: string) => setEvents((prev) => [...prev, name]);
    return (
      <>
        <Button
          onClick={() => window.localStorage.removeItem(args.storageKey!)}
        >
          پاک کردن حافظه
        </Button>
        <pre data-testid="events">{events.join(",")}</pre>
        <QuickGuide
          {...args}
          onComplete={() => log("complete")}
          onSkip={() => log("skip")}
          onDismiss={() => log("dismiss")}
          onStepChange={(i) => log(`step${i}`)}
        />
      </>
    );
  },
};

export const Default: Story = {
  args: { steps, headerTitle: "طرح رشد ثروت" },
  render: (args) => {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>باز کردن راهنما</Button>
        <QuickGuide {...args} open={open} onOpenChange={setOpen} />
      </>
    );
  },
};
