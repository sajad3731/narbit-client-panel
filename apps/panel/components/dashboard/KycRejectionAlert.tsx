"use client";

import { Alert, AlertDescription, Button } from "@narbit/uikit";
import { AlertCircle } from "lucide-react";
import { getKycDocumentRejections, useProfileUser } from "../profile";
import Link from "next/link";
import { Fragment } from "react";

function KycRejectionAlert() {
  const { kycInfo, kycLevel } = useProfileUser();

  const nationalRejected = kycInfo?.national_card_assess_type === "REJECTED";
  const consentRejected = kycInfo?.consent_document_assess_type === "REJECTED";

  if (
    (!nationalRejected && !consentRejected) ||
    kycLevel === "LEGAL" ||
    kycInfo?.kyc_video_status_type === "PROCESSING" ||
    kycInfo?.kyc_video_status_type === "VIDEO_UPLOADED" ||
    kycInfo?.kyc_video_status_type === "SUBMIT_ENQUEUED"
  ) {
    return null;
  }

  const rejections = getKycDocumentRejections(kycInfo);

  // Route the user to the step that was rejected (national card is fixed first).
  const target = nationalRejected
    ? "/verification/level2/method/default/national-card"
    : "/verification/level2/method/default/personal-image";

  return (
    <Alert
      dir="rtl"
      className="flex flex-col gap-3 border-none sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-2">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <AlertDescription className="text-foreground">
          احراز هویت شما{" "}
          {rejections.map((rejection, index) => (
            <Fragment key={rejection.document}>
              {index > 0 && " و "}
              در بخش{" "}
              <span className="font-semibold">{rejection.documentLabel}</span>
              {rejection.reasonLabel && (
                <>
                  {" "}
                  به دلیل{" "}
                  <bdi className="font-semibold">{rejection.reasonLabel}</bdi>
                </>
              )}
            </Fragment>
          ))}{" "}
          رد شد. لطفاً دوباره تلاش کنید.
        </AlertDescription>
      </div>
      <Button asChild variant="secondary" size="sm" className="shrink-0">
        <Link
          href={target}
          data-attr="home-kyc-rejection-alert-link-resume-verification"
          id="home-kyc-rejection-alert-link-resume-verification"
        >
          تکمیل احراز هویت
        </Link>
      </Button>
    </Alert>
  );
}

export default KycRejectionAlert;
