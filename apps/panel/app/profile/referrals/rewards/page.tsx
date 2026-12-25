"use client";

import { Suspense } from "react";
import { Skeleton } from "@narbit/uikit";
import RewardsList from "./components/RewardsList";
import { useRewardsParams } from "./_lib/use-rewards-params";

const RewardsPage = () => (
  // useSearchParams needs a Suspense boundary above it.
  <Suspense fallback={<RewardsSkeleton />}>
    <RewardsView />
  </Suspense>
);

export default RewardsPage;

const RewardsView = () => {
  const { state } = useRewardsParams();

  return (
    <div className="mx-auto w-[calc(100vw-32px)] max-w-[1000px]">
      <div className="mx-auto w-full lg:max-w-[1000px]">
        <div className="w-full rounded-3xl bg-background">
          <div className="text-xl font-bold text-foreground">
            پاداش‌های دریافتی
          </div>

          <div className="w-full">
            <RewardsList state={state} />
          </div>
        </div>
      </div>
    </div>
  );
};

const RewardsSkeleton = () => (
  <div className="mx-auto w-[calc(100vw-32px)] max-w-[1000px]">
    <Skeleton className="h-6 w-40" />
    <Skeleton className="mt-4! h-[320px] w-full" />
  </div>
);
