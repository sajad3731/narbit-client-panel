"use client";

import { Tabs, TabsList, TabsTrigger, Skeleton } from "@narbit/uikit";
import { Suspense } from "react";
import VerifiedInvites from "./components/VerifiedInvites";
import PendingInvites from "./components/PendingInvites";
import { useInvitesParams } from "./_lib/use-invites-params";

const Page = () => (
  // useSearchParams needs a Suspense boundary above it.
  <Suspense fallback={<InvitesSkeleton />}>
    <InvitesView />
  </Suspense>
);

export default Page;

const InvitesView = () => {
  const { state, setParams } = useInvitesParams();

  return (
    <div className="mx-auto w-[calc(100vw-32px)] max-w-[1000px]">
      <div className="mx-auto w-full lg:max-w-[1000px]">
        <div className="w-full rounded-3xl bg-background">
          <div className="text-xl font-bold text-foreground">
            دوستان دعوت شده
          </div>

          <div className="mt-5 w-full">
            <Tabs
              value={state.type}
              onValueChange={(value) =>
                setParams({ type: value as typeof state.type })
              }
              dir="rtl"
            >
              <TabsList
                variant="line"
                className="w-full justify-start border-b border-border lg:gap-6"
              >
                <TabsTrigger
                  className="-mb-px flex-1 rounded-none border-b-2 border-transparent pb-3.5 text-xs shadow-none! data-[state=active]:border-foreground data-[state=active]:text-foreground lg:flex-none"
                  value="verified"
                >
                  دعوت های احراز شده
                </TabsTrigger>
                <TabsTrigger
                  className="-mb-px flex-1 rounded-none border-b-2 border-transparent pb-3.5 text-xs shadow-none! data-[state=active]:border-foreground data-[state=active]:text-foreground lg:flex-none"
                  value="pending"
                >
                  دعوت های در انتظار
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="w-full">
            {state.type === "verified" ? (
              <VerifiedInvites page={state.page} state={state} />
            ) : (
              <PendingInvites page={state.page} state={state} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const InvitesSkeleton = () => (
  <div className="mx-auto w-[calc(100vw-32px)] max-w-[1000px]">
    <Skeleton className="h-6 w-40" />
    <Skeleton className="mt-5! h-10 w-full" />
    <Skeleton className="mt-4! h-[320px] w-full" />
  </div>
);
