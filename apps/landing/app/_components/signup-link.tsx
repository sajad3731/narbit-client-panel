"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useCaptureReferral, useSignupUrl } from "@/lib/hooks/useReferralCode";

type SignupLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  /** Panel path, e.g. `/signup`. */
  path?: string;
};

/** Link to panel signup that carries the stored referral code. */
export function SignupLink({ path, ...props }: SignupLinkProps) {
  return <Link href={useSignupUrl(path)} prefetch={false} {...props} />;
}

/** Mounted once in the layout so every landing page captures `?referral=`. */
export function ReferralCapture() {
  useCaptureReferral();
  return null;
}
