"use client";

import React, { type ReactNode } from "react";
import { Button, Progress } from "@narbit/uikit";
import { ChevronRight } from "lucide-react";

interface CryptoFlowShellProps {
  title: string;
  description: string;
  /** Wizard position; 0 marks a gate step, which hides the counter and bar. */
  stepNumber: number;
  totalSteps: number;
  progressPercent: number;
  backLabel: string;
  onBack: () => void;
  /** Optional control opposite the back button (withdraw's help button). */
  headerAction?: ReactNode;
  backButtonClassName?: string;
  cardClassName?: string;
  /**
   * Analytics id stem for this flow (e.g. "deposit-crypto"). The back button
   * derives its id from it — see docs/ANALYTICS_IDS.md §4.
   */
  analyticsId: string;
  children: ReactNode;
}

/**
 * Header, progress and step frame shared by the crypto deposit and withdraw
 * wizards. Purely presentational — each flow keeps its own provider and step
 * switch and passes the resolved copy in.
 */
export function CryptoFlowShell({
  title,
  description,
  stepNumber,
  totalSteps,
  progressPercent,
  backLabel,
  onBack,
  headerAction,
  backButtonClassName = "p-0! hover:bg-transparent",
  cardClassName = "w-full lg:rounded-3xl lg:p-6 bg-background mt-4",
  analyticsId,
  children,
}: CryptoFlowShellProps) {
  const showProgress = stepNumber !== 0;

  return (
    <div className="w-full p-4 lg:mt-8 lg:w-[510px] lg:p-0">
      <div className="flex w-full items-center justify-between">
        <Button
          variant={"ghost"}
          className={backButtonClassName}
          onClick={onBack}
          data-attr={`${analyticsId}-shell-back-btn-go-to-previous-step`}
          id={`${analyticsId}-shell-back-btn-go-to-previous-step`}
        >
          <ChevronRight className="h-4 w-4" />
          {backLabel}
        </Button>
        {headerAction}
      </div>
      <div className={cardClassName}>
        <div className="flex items-center gap-x-2">
          <div className="text-xl font-bold text-foreground">{title}</div>
          {showProgress && (
            <div className="text-base font-bold text-muted-foreground">
              {stepNumber}/{totalSteps}
            </div>
          )}
        </div>
        <div className="mt-2 text-xs font-normal text-muted-foreground">
          {description}
        </div>
        {showProgress && (
          <div className="mt-3 w-full">
            <Progress className="h-2 rtl:rotate-180" value={progressPercent} />
          </div>
        )}

        <div className="mt-4 w-full">{children}</div>
      </div>
    </div>
  );
}
