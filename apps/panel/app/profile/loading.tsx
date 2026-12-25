import { Skeleton } from "@narbit/uikit";

/**
 * Route loading UI for the profile section.
 *
 * Matches the layout's two-column shell (sidebar card on the right in RTL,
 * content on the left) so switching between profile pages keeps the frame
 * steady and only the panel body swaps.
 */
export default function ProfileLoading() {
  return (
    <div className="w-full gap-6 lg:flex" dir="rtl" aria-busy>
      <aside className="hidden w-64 shrink-0 flex-col gap-4 lg:flex">
        <div className="flex items-center gap-3">
          <Skeleton className="size-12 shrink-0 rounded-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-28 rounded-md" />
            <Skeleton className="h-3 w-20 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-16 w-full rounded-2xl" />
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-lg" />
          ))}
        </div>
      </aside>

      <section className="flex w-full flex-col gap-4 lg:min-w-[520px]">
        <Skeleton className="h-6 w-40 rounded-md" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-xl" />
        ))}
      </section>
    </div>
  );
}
