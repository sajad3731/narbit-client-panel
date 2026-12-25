"use client";

import React from "react";
import { useExplicitBackTarget } from "@/hooks/use-explicit-back-target";

/**
 * Browser Back on any deposit route lands on /wallet (not history.back).
 */
export function DepositBackGuard({ children }: { children: React.ReactNode }) {
  useExplicitBackTarget("/wallet", true);
  return <>{children}</>;
}
