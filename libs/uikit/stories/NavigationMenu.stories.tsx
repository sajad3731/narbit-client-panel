import type { Meta, StoryObj } from "@storybook/react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@narbit/uikit";

const meta = {
  title: "Components/NavigationMenu",
  component: NavigationMenu,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
} satisfies Meta<typeof NavigationMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>محصولات</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="gap-3 p-6 grid w-[400px]">
              <NavigationMenuLink className="space-y-1 rounded-md p-3 block leading-none no-underline transition-colors outline-none select-none hover:bg-accent hover:text-accent-foreground">
                <div className="text-sm font-medium">معاملات نقدی</div>
                <p className="text-sm leading-snug line-clamp-2 text-muted-foreground">
                  خرید و فروش فوری ارزهای دیجیتال
                </p>
              </NavigationMenuLink>
              <NavigationMenuLink className="space-y-1 rounded-md p-3 block leading-none no-underline transition-colors outline-none select-none hover:bg-accent hover:text-accent-foreground">
                <div className="text-sm font-medium">معاملات آتی</div>
                <p className="text-sm leading-snug line-clamp-2 text-muted-foreground">
                  معاملات با اهرم و قراردادهای آتی
                </p>
              </NavigationMenuLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink className="group h-10 rounded-md px-4 py-2 text-sm font-medium inline-flex w-max items-center justify-center bg-background transition-colors hover:bg-accent hover:text-accent-foreground">
            بازارها
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  ),
};
