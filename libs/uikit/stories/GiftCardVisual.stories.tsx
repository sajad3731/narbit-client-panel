import type { Meta, StoryObj } from "@storybook/react";
import { GiftCardVisual } from "@narbit/uikit";

const meta = {
  title: "Components/GiftCardVisual",
  component: GiftCardVisual,
  parameters: {
    layout: "padded",
  },
  args: {
    brandId: "playstation",
    regionCode: "US",
    amount: "$50",
    interactive: true,
  },
} satisfies Meta<typeof GiftCardVisual>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Brands with a hover signature, in the order the store lists them. */
const SIGNATURE_BRANDS: { id: string; region: string; amount: string }[] = [
  { id: "playstation", region: "US", amount: "$50" },
  { id: "steam", region: "TR", amount: "₺500" },
  { id: "xbox", region: "GB", amount: "£25" },
  { id: "apple", region: "US", amount: "$100" },
  { id: "amazon", region: "DE", amount: "€50" },
  { id: "google-play", region: "US", amount: "$25" },
  { id: "openai", region: "US", amount: "$20" },
  { id: "fortnite", region: "US", amount: "$25" },
  { id: "twitch", region: "US", amount: "$15" },
  { id: "nintendo", region: "JP", amount: "¥3,000" },
  { id: "netflix", region: "TR", amount: "₺300" },
  { id: "ea-games", region: "US", amount: "$30" },
  { id: "pubg-mobile", region: "AE", amount: "$10" },
];

export const Default: Story = {
  render: (args) => (
    <div className="w-80">
      <GiftCardVisual {...args} />
    </div>
  ),
};

/** Hover (or tab to) any card: each brand plays its own animation. */
export const HoverSignatures: Story = {
  render: () => (
    <div className="max-w-5xl gap-6 sm:grid-cols-3 lg:grid-cols-4 grid grid-cols-2">
      {SIGNATURE_BRANDS.map(({ id, region, amount }) => (
        <a
          key={id}
          href="#"
          onClick={(event) => event.preventDefault()}
          className="gap-2 rounded-2xl focus-visible:ring-orange-500 flex flex-col outline-none focus-visible:ring-2"
        >
          <GiftCardVisual
            brandId={id}
            regionCode={region}
            amount={amount}
            interactive
          />
          <span className="px-1 font-mono text-xs text-muted-foreground">
            {id}
          </span>
        </a>
      ))}
    </div>
  ),
};

/** Every signature in its hovered state at once, for visual review. */
export const ActiveState: Story = {
  render: () => (
    <div className="max-w-5xl gap-6 sm:grid-cols-3 lg:grid-cols-4 grid grid-cols-2">
      {SIGNATURE_BRANDS.map(({ id, region, amount }) => (
        <GiftCardVisual
          key={id}
          brandId={id}
          regionCode={region}
          amount={amount}
          interactive
          active
        />
      ))}
    </div>
  ),
};
