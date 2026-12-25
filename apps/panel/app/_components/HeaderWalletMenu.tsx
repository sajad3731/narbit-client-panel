import { FeatureButton } from "@/components/features";
import { useProfileUser } from "@/components/profile";
import StatefulText from "@/components/stateful-text/StatefulText";
import {
  useWalletDepositTypeModal,
  useWalletWithdrawTypeModal,
} from "@/components/wallet-transfer-type";
import { useLedgerGetPortfolioStatsNormalized } from "@narbit/data";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@narbit/uikit";
import { decimalize } from "@narbit/utils";
import {
  ArrowDownLeft,
  ArrowUpLeft,
  ChevronDown,
  ChevronLeft,
  Eye,
  EyeOff,
  History,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { historyHref } from "@/app/(dashboard)/history/_lib/search-params";
import { useBalanceVisibility } from "@/lib/balance-visibility";

interface Props {
  isDesktop: boolean;
}

const links = [
  {
    icon: <ArrowDownLeft className="h-6 w-6 stroke-1 text-[#FF5C00]" />,
    title: "واریز",
    type: "deposit",
  },
  {
    icon: <ArrowUpLeft className="h-6 w-6 stroke-1 text-[#FF5C00]" />,
    title: "برداشت",
    type: "withdraw",
  },
  {
    icon: <History className="h-6 w-6 stroke-1 text-[#FF5C00]" />,
    title: "تاریخچه",
    type: "history",
  },
];

const HeaderWalletMenu = ({ isDesktop }: Props) => {
  const router = useRouter();
  const { open: openDepositTypeModal } = useWalletDepositTypeModal();
  const { open: openWithdrawTypeModal } = useWalletWithdrawTypeModal();
  const isBalanceVisible = useBalanceVisibility(
    (state) => state.isBalanceVisible
  );
  const toggleBalanceVisibility = useBalanceVisibility(
    (state) => state.toggleBalanceVisibility
  );
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);
  const [activeUnit, setActiveUnit] = useState<"USDT" | "TMN">("TMN");
  const [unitDropdownOpen, setUnitDropdownOpen] = useState(false);

  const { userUuid } = useProfileUser();
  const { data: portfolioStatsResponse } = useLedgerGetPortfolioStatsNormalized(
    userUuid,
    undefined,
    {
      query: {
        enabled: !!userUuid,
        queryKey: ["portfolio-stats", userUuid],
      },
    }
  );

  const totalBalance =
    activeUnit === "TMN"
      ? decimalize(portfolioStatsResponse?.data.total_value_irt).toFixed(0)
      : portfolioStatsResponse?.data.total_value_usdt;
  const change24hAmount =
    activeUnit === "USDT"
      ? portfolioStatsResponse?.data.change_24h_amount_usdt
      : portfolioStatsResponse?.data.change_24h_amount_irt;
  const change24hPercent =
    activeUnit === "USDT"
      ? portfolioStatsResponse?.data.change_24h_percent_usdt
      : portfolioStatsResponse?.data.change_24h_percent;

  const walletMenuHoverTimeoutRef = useRef<
    ReturnType<typeof setTimeout> | undefined
  >(undefined);
  const walletMenuRef = useRef<HTMLDivElement>(null);

  const openWalletMenuMenu = () => {
    if (walletMenuHoverTimeoutRef.current) {
      clearTimeout(walletMenuHoverTimeoutRef.current);
    }
    setWalletMenuOpen(true);
  };

  const closeWalletMenuMenuWithDelay = () => {
    if (walletMenuHoverTimeoutRef.current) {
      clearTimeout(walletMenuHoverTimeoutRef.current);
    }
    walletMenuHoverTimeoutRef.current = setTimeout(() => {
      setWalletMenuOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (walletMenuHoverTimeoutRef.current) {
        clearTimeout(walletMenuHoverTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!walletMenuOpen || !isDesktop) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest?.("[data-radix-popper-content-wrapper]")) {
        return;
      }

      if (walletMenuRef.current && !walletMenuRef.current.contains(target)) {
        setWalletMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [walletMenuOpen, isDesktop]);

  const actionHandler = (type: string) => {
    if (type === "deposit") {
      openDepositTypeModal();
    } else if (type === "withdraw") {
      openWithdrawTypeModal();
    } else if (type === "history") {
      router.push(historyHref("trade"));
    }
  };

  return (
    <div
      className="relative flex flex-col items-center"
      ref={walletMenuRef}
      onMouseEnter={() => {
        if (isDesktop) {
          openWalletMenuMenu();
        }
      }}
      onMouseLeave={() => {
        // Skip closing if the unit dropdown (portal) is open — moving the
        // cursor onto that portal content fires mouseleave here since it's
        // outside this DOM subtree, even though it's visually inside.
        if (isDesktop && !unitDropdownOpen) {
          closeWalletMenuMenuWithDelay();
        }
      }}
    >
      <FeatureButton
        feature="WALLET"
        size="sm"
        className="gap-2 text-muted-foreground"
        variant="ghost"
        aria-expanded={walletMenuOpen}
        onClick={() => {
          router.push("/wallet");
        }}
        // onClick={() => setWalletMenuOpen((prev) => !prev)}
        data-attr="nav-header-wallet-btn-go-to-wallet"
        id="nav-header-wallet-btn-go-to-wallet"
      >
        <Wallet className="h-4 w-4" />
        کیف پول
      </FeatureButton>
      {walletMenuOpen && (
        <div className="absolute top-full z-50 mt-2 w-[320px] overflow-hidden rounded-3xl border bg-background p-4 shadow-lg">
          <div
            className="flex w-full cursor-pointer items-center justify-between gap-x-2 p-4"
            onClick={() => {
              router.push("/wallet");
            }}
            data-attr="nav-header-wallet-menu-summary-card-go-to-wallet"
            id="nav-header-wallet-menu-summary-card-go-to-wallet"
          >
            <div className="flex-1">
              <div className="flex items-center gap-x-2">
                <div className="text-xs font-normal text-muted-foreground">
                  ارزش دارایی‌ها
                </div>
                <Button
                  variant={"ghost"}
                  className="flex h-5! w-5! items-center justify-center p-0!"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleBalanceVisibility();
                  }}
                  data-attr="nav-header-wallet-menu-balance-visibility-btn-toggle-balance"
                  id="nav-header-wallet-menu-balance-visibility-btn-toggle-balance"
                >
                  {isBalanceVisible ? (
                    <Eye className="h-5! w-5! text-muted-foreground" />
                  ) : (
                    <EyeOff className="h-5! w-5! text-muted-foreground" />
                  )}
                </Button>
              </div>

              <div className="mt-2 flex items-center gap-x-2 py-1">
                <StatefulText
                  className="text-lg font-bold text-foreground"
                  isHidden={!isBalanceVisible}
                >
                  {totalBalance}
                </StatefulText>
                <DropdownMenu dir="rtl" onOpenChange={setUnitDropdownOpen}>
                  {/* asChild: the trigger renders its own <button>, so without
                      it the <Button> below nests a button inside a button —
                      invalid HTML that the browser reparents, causing a
                      hydration mismatch. */}
                  <DropdownMenuTrigger
                    asChild
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className="border-transparent! outline-transparent!"
                  >
                    <Button
                      size={"sm"}
                      variant="ghost"
                      className="border-transparent! px-0! py-0.5! outline-transparent! hover:bg-transparent"
                      data-attr="nav-header-wallet-menu-unit-btn-open-unit-menu"
                      id="nav-header-wallet-menu-unit-btn-open-unit-menu"
                    >
                      {activeUnit === "TMN" ? "تومان" : "تتر"}
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <DropdownMenuItem
                      onClick={() => {
                        setActiveUnit("TMN");
                      }}
                      data-attr="nav-header-wallet-menu-unit-menu-item-select-toman"
                      id="nav-header-wallet-menu-unit-menu-item-select-toman"
                    >
                      تومان
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        setActiveUnit("USDT");
                      }}
                      data-attr="nav-header-wallet-menu-unit-menu-item-select-tether"
                      id="nav-header-wallet-menu-unit-menu-item-select-tether"
                    >
                      تتر
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="mt-2 flex items-center gap-x-2">
                <div className="text-[10px] font-normal text-muted-foreground">
                  تغییرات امروز
                </div>
                <StatefulText
                  isColorful
                  showPlusIcon
                  className="text-xs font-normal"
                  isHidden={!isBalanceVisible}
                >
                  {activeUnit === "USDT"
                    ? decimalize(change24hAmount).toDP(2).toFixed()
                    : decimalize(change24hAmount).toFixed(0)}
                </StatefulText>
                {decimalize(change24hPercent).isZero() ||
                !isBalanceVisible ? null : decimalize(
                    change24hPercent
                  ).greaterThan(0) ? (
                  <TrendingUp className="h-4 w-4 text-green-700 dark:text-green-300" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-destructive" />
                )}
                <StatefulText
                  isColorful
                  showPlusIcon
                  isPercentage
                  className="text-xs font-normal"
                  isHidden={!isBalanceVisible}
                >
                  {decimalize(change24hPercent).lessThan(1)
                    ? decimalize(change24hPercent).toDP(2).toFixed()
                    : decimalize(change24hPercent).toFixed(0)}
                </StatefulText>
              </div>
            </div>
            <ChevronLeft className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="mt-2 flex w-full items-stretch gap-x-2">
            {links.map((item) => (
              <div
                key={item.type}
                className="flex h-20 flex-1 cursor-pointer flex-col items-center justify-center gap-y-2 rounded-lg bg-primary-foreground p-4"
                onClick={() => {
                  actionHandler(item.type);
                }}
                data-attr={`nav-header-wallet-menu-shortcut-card-start-${item.type.toLowerCase()}`}
                id={`nav-header-wallet-menu-shortcut-card-start-${item.type.toLowerCase()}`}
              >
                {item.icon}
                <div className="text-[10px] font-medium text-muted-foreground">
                  {item.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default HeaderWalletMenu;
