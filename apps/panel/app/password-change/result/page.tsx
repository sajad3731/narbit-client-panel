"use client";

import React from "react";
import { BadgeCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@narbit/uikit";

export default function ChangePasswordResultPage() {
  const router = useRouter();

  return (
    <div className="min-h-dvh bg-primary-foreground pt-16 lg:px-4 lg:pt-20 lg:pb-6">
      <div className="relative mx-auto flex min-h-[calc(100vh-64px)] w-full max-w-[419px] flex-col overflow-hidden bg-background p-4 shadow-lg md:p-6 lg:min-h-[648px] lg:rounded-3xl">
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

        <div
          className="relative z-10 flex h-full flex-col justify-between"
          dir="rtl"
        >
          <div className="flex flex-1 flex-col items-center pt-10 text-center">
            <BadgeCheck
              className="mt-16 h-16 w-16 text-green-500"
              strokeWidth={0.5}
            />

            <h1 className="mt-4 text-2xl font-bold text-foreground">
              تغییر موفق!
            </h1>
            <p className="mt-2 max-w-[264px] text-sm text-muted-foreground">
              رمز عبور شما با موفقیت تغییر کرد.
            </p>
            <p className="mt-4 max-w-[264px] text-sm text-foreground">
              به دلایل امنیتی تا 24 ساعت شما قادر به واریز و برداشت نخواهید بود.
            </p>
          </div>
        </div>
        <Button
          size="lg"
          className="mt-auto h-12 w-full"
          onClick={() => router.push("/signin")}
          data-attr="auth-password-change-result-btn-go-to-signin"
          id="auth-password-change-result-btn-go-to-signin"
        >
          ورود مجدد
        </Button>
      </div>
    </div>
  );
}
