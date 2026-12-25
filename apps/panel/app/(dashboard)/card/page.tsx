"use client";

import React, { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCardProducts, useCards } from "@narbit/data/card";
import { useProfileUser } from "@/components/profile";
import { CardIntro } from "./_components/card-intro";
import { CardHome } from "./_components/card-home";
import { CardHomeSkeleton } from "./_components/card-skeleton";
import { isKycLevelOneOrAbove } from "@/lib/kyc/feature-eligibility";
import { useUsdtFundingBalance } from "@/lib/mock-funding/use-usdt-funding-balance";

/**
 * No cards → product intro and lineup; cards → management home with a
 * switcher. The selected card lives in `?card=` so links and refresh keep it.
 */
export default function CardPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const {
    userUuid,
    kycLevel,
    phoneNumber,
    isLoading: isUserLoading,
  } = useProfileUser();
  const cardsQ = useCards(userUuid);
  const productsQ = useCardProducts();
  const funding = useUsdtFundingBalance(userUuid);

  const selectCard = useCallback(
    (uuid: string) => {
      // Drop `issued` so the entrance animation does not replay on switch.
      router.replace(`${pathname}?card=${uuid}`, { scroll: false });
    },
    [router, pathname]
  );

  if (isUserLoading || cardsQ.isLoading) return <CardHomeSkeleton />;

  const cards = cardsQ.data ?? [];
  if (!cards.length) {
    return <CardIntro kycEligible={isKycLevelOneOrAbove(kycLevel)} />;
  }

  const requested = searchParams.get("card");
  const card = cards.find((c) => c.uuid === requested) ?? cards[0];
  const owned = new Set(cards.map((c) => c.productId));
  const canAddMore =
    !productsQ.data || productsQ.data.some((p) => !owned.has(p.id));

  return (
    <CardHome
      // Remount per card so revealed details / flip never leak across cards.
      key={card.uuid}
      card={card}
      cards={cards}
      onSelectCard={selectCard}
      canAddMore={canAddMore}
      userUuid={userUuid}
      phoneNumber={phoneNumber}
      availableUsdt={funding.availableUsdt}
      justIssued={searchParams.get("issued") === "1" && card.uuid === requested}
    />
  );
}
