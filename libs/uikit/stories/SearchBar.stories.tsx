import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { SearchBar } from "@narbit/uikit";

const meta = {
  title: "Components/SearchBar",
  component: SearchBar,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    placeholder: {
      control: "text",
      description: "Placeholder text",
      defaultValue: "Search...",
    },
    disabled: {
      control: "boolean",
      description: "Disable input interaction",
      defaultValue: false,
    },
    clearAriaLabel: {
      control: "text",
      description: "Accessible label for the clear button",
      defaultValue: "Clear search",
    },
  },
} satisfies Meta<typeof SearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "Search...",
    className: "w-[280px]",
  },
};

export const Controlled: Story = {
  render: function ControlledSearchBar() {
    const [query, setQuery] = useState("");
    return (
      <SearchBar
        className="w-[280px]"
        placeholder="Search..."
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
    );
  },
};

export const WithInitialValue: Story = {
  args: {
    placeholder: "Search...",
    defaultValue: "bitcoin",
    className: "w-[280px]",
  },
};

export const Disabled: Story = {
  args: {
    placeholder: "Search...",
    disabled: true,
    className: "w-[280px]",
  },
};
