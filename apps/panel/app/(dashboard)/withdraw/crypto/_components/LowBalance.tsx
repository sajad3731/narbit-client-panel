import { Button } from "@narbit/uikit";
import { ChevronRight, Coins } from "lucide-react";
import Link from "next/link";
import React from "react";
import { messages } from "../_data/messages";

const LowBalance = () => {
  return (
    <div className="flex w-full flex-col items-center justify-center lg:h-[50vh]">
      <Coins className="h-10 w-10 stroke-1 text-muted-foreground" />
      <div className="mt-4 text-xl font-bold text-primary">
        {messages.zero.title}
      </div>
      <div className="mt-1 max-w-[170px] text-center text-xs font-medium text-muted-foreground">
        {messages.zero.body}
      </div>
      <Link
        href={"/wallet"}
        className="mt-4"
        data-attr="withdraw-crypto-low-balance-link-go-to-wallet"
        id="withdraw-crypto-low-balance-link-go-to-wallet"
      >
        <Button variant={"secondary"}>
          <ChevronRight className="h-4 w-4" />
          {messages.zero.backToWallet}
        </Button>
      </Link>
    </div>
  );
};

export default LowBalance;
