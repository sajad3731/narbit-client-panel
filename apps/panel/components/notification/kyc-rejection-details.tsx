"use client";

import { cn } from "@narbit/uikit";
import {
  getKycDocumentRejections,
  getKycRejectionSummary,
  useProfileUser,
} from "@/components/profile";
import NotificationContent from "./NotificationContent";

interface Props {
  /** Original notification message, shown only when no rejection is known. */
  fallback: string | null | undefined;
  className?: string;
}

/**
 * Detail-modal body for a level-2 KYC rejection: one section per rejected
 * document (name + reason, then the explanation). Falls back to the
 * notification message while KYC info is unavailable or nothing is rejected.
 */
export const KycRejectionDetails = ({ fallback, className }: Props) => {
  const { kycInfo } = useProfileUser();
  const rejections = getKycDocumentRejections(kycInfo);

  if (rejections.length === 0) {
    return <NotificationContent content={fallback} className={className} />;
  }

  return (
    <div
      dir="rtl"
      className={cn("flex flex-col gap-4 [unicode-bidi:isolate]", className)}
    >
      {rejections.map((rejection) => (
        <section key={rejection.document}>
          <div className="text-sm leading-relaxed text-foreground">
            <span className="font-bold">{rejection.documentLabel}:</span>
            {rejection.reasonLabel && (
              <>
                {" "}
                <bdi>{rejection.reasonLabel}</bdi>
              </>
            )}
          </div>
          <NotificationContent
            content={rejection.description}
            className="mt-1 text-sm font-medium text-muted-foreground"
          />
        </section>
      ))}
    </div>
  );
};

/**
 * List-preview text for a level-2 KYC rejection: document names and reason
 * labels only. Falls back to the notification message like the modal does.
 */
export const KycRejectionPreview = ({ fallback, className }: Props) => {
  const { kycInfo } = useProfileUser();
  const summary = getKycRejectionSummary(getKycDocumentRejections(kycInfo));

  // Same renderer as every other preview: its `dir="auto"` sees the Persian
  // text directly (a <bdi> wrapper would hide it and fall back to LTR).
  return (
    <NotificationContent
      content={summary ?? fallback}
      lineClamp={2}
      className={className}
    />
  );
};
