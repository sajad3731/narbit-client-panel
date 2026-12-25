"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@narbit/uikit";
import { BadgeCheck, ChevronLeft } from "lucide-react";

export default function VerificationLevel2ResultPage() {
  const router = useRouter();
  const handleGoHome = () => {
    router.push("/");
  };

  return (
    <>
      <div
        style={{
          position: "absolute",
          top: "-408px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "496px",
          height: "496px",
          backgroundColor: "#22c55e",
          borderRadius: "50%",
          filter: "blur(70px)",
          zIndex: 0,
        }}
        aria-hidden="true"
      />
      <div className="flex w-full flex-1 flex-col items-center justify-center pb-20">
        <BadgeCheck
          className="mt-16 h-16 w-16 text-green-500"
          strokeWidth={0.5}
        />
        <h1 className="mt-4 text-xl font-bold text-foreground">ثبت موفق!</h1>
        <p className="mt-4 max-w-[242px] text-center text-xs text-foreground">
          اطلاعات شما با موفقیت ثبت شد. نتیجه فرآیند از طریق پیامک به شما اطلاع
          داده می‌شود.
        </p>
      </div>

      <Button
        size="lg"
        variant="default"
        className="h-12 w-full"
        onClick={handleGoHome}
        data-attr="kyc-level2-result-btn-go-to-dashboard"
        id="kyc-level2-result-btn-go-to-dashboard"
      >
        رفتن به پنل
        <ChevronLeft className="h-4 w-4 stroke-1" />
      </Button>
    </>
  );
}
