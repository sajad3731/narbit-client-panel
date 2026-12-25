"use client";

import React, { useEffect } from "react";
import { Button } from "@narbit/uikit";
import { CircleAlert } from "lucide-react";
import { messages } from "./_data/messages";

/**
 * Route error boundary. Recoverable by design: `reset()` re-renders the
 * segment, so a transient render/data failure does not strand the user.
 */
export default function WithdrawCryptoError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("withdraw/crypto route error", error);
  }, [error]);

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-[510px] p-4 lg:mt-8 lg:p-0">
        <div className="mt-4 flex w-full flex-col items-center gap-3 bg-background py-16 lg:rounded-3xl lg:p-6">
          <CircleAlert className="h-10 w-10 stroke-1 text-muted-foreground" />
          <p className="text-center text-sm text-muted-foreground">
            {messages.loadError}
          </p>
          <Button
            variant="outline"
            onClick={reset}
            data-attr="withdraw-crypto-error-retry-btn-reload-flow"
            id="withdraw-crypto-error-retry-btn-reload-flow"
          >
            {messages.retry}
          </Button>
        </div>
      </div>
    </div>
  );
}
