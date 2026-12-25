import { ApiError } from "@/components/api-error";
import NoData from "@/components/no-data/NoData";
import { Button } from "@narbit/uikit";
import { ChevronLeft, FileClock, FilterX } from "lucide-react";
import Link from "next/link";
import type { AnyHistorySource } from "../_lib/sources";

const FRAME = "w-full h-[50dvh] lg:h-[30vh] flex items-center justify-center";

export function HistoryError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={FRAME}>
      <ApiError retryFunction={onRetry} />
    </div>
  );
}

export function HistoryEmpty({
  source,
  filtered,
  onClearFilters,
}: {
  source: AnyHistorySource;
  filtered: boolean;
  onClearFilters: () => void;
}) {
  if (filtered) {
    return (
      <div className={FRAME}>
        <NoData
          icon={
            <FilterX className="h-10 w-10 stroke-1 text-muted-foreground" />
          }
          description="موردی یافت نشد."
          actionButton={
            <Button variant="secondary" size="sm" onClick={onClearFilters}>
              <FilterX className="h-4 w-4 stroke-1" />
              حذف فیلترها
            </Button>
          }
        />
      </div>
    );
  }

  const { description, action } = source.empty;
  return (
    <div className={FRAME}>
      <NoData
        icon={
          <FileClock className="h-10 w-10 stroke-1 text-muted-foreground" />
        }
        description={description}
        actionButton={
          action && (
            <Button variant="secondary" size="sm" asChild>
              <Link href={action.href}>
                {action.label}
                <ChevronLeft className="h-4! w-4!" />
              </Link>
            </Button>
          )
        }
      />
    </div>
  );
}
