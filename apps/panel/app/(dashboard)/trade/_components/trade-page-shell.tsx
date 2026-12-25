import type { ReactNode } from "react";
import { cn } from "@narbit/uikit";
import { UsdtIrtNotice } from "./usdt-irt-notice";

/**
 * The /trade two-column frame: optional USDT/IRT notice, the trade card box
 * and the desktop chart box. The page and its skeleton both render through it
 * so their boxes stay identical.
 */
export function TradePageShell({
  showNotice,
  feeNote = "کارمزد معامله آنی در ناربیت همیشه صفر است.",
  card,
  chart,
}: {
  showNotice: boolean;
  feeNote?: string;
  card: ReactNode;
  /** Desktop-only chart box content; omitted, the box is not rendered. */
  chart?: ReactNode;
}) {
  return (
    <div className="bg-background sm:bg-primary-foreground sm:px-4">
      {showNotice && (
        <UsdtIrtNotice className="mx-4 mt-4 sm:mx-auto sm:max-w-[392px] lg:max-w-[1013px]" />
      )}
      <div
        className={cn(
          "mx-auto flex w-full items-stretch justify-center gap-6",
          showNotice ? "sm:mt-4" : "lg:mt-8"
        )}
      >
        <div className="w-full sm:max-w-[392px]">
          <div className="bg-background p-4 sm:rounded-3xl sm:shadow-[0px_65px_80px_-40px_#00000029] md:p-6 lg:p-8">
            {card}
            <p className="mt-4 text-center text-xs font-medium text-muted-foreground">
              {feeNote}
            </p>
          </div>
        </div>
        {chart != null && (
          <div className="hidden w-full max-w-[597px] rounded-3xl bg-background p-6 lg:flex">
            {chart}
          </div>
        )}
      </div>
    </div>
  );
}
