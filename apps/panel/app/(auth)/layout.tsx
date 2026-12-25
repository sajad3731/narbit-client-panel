"use client";

/**
 * Auth Layout
 * Layout for authentication pages (login, verify, signup)
 * Supports split layout (image left, form right) for signup
 * Falls back to centered layout for other pages
 */

import React from "react";
// import Image from "next/image";
import { GuestGuard } from "@/components/auth";

import dynamic from "next/dynamic";
import { Skeleton } from "@narbit/uikit";
import PwaGuideModal from "./_components/PwaGuideModal";
import { PageTopAnchor } from "@/components/announcements/page-top-anchor";

const AuthBanner = dynamic(
  () => import("@/app/(auth)/_components/AuthBanner"),
  {
    ssr: false,
    loading: () => <Skeleton className="h-full w-full" />,
  }
);

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <GuestGuard>
      <div className="mx-auto mt-14 flex max-w-[1040px] flex-row-reverse gap-6 lg:mt-36">
        {/* Left side - Image */}
        <div className="relative hidden items-center justify-center overflow-hidden rounded-3xl bg-black lg:flex lg:h-[568px] lg:w-full lg:flex-1">
          <AuthBanner />
        </div>

        {/* Right side - Form */}
        <div className="w-full rounded-3xl bg-background p-4 lg:w-[420px] lg:p-6 lg:shadow-card-md">
          <PageTopAnchor className="mb-4" />
          {children}
        </div>
      </div>

      <PwaGuideModal />
    </GuestGuard>
  );
}
