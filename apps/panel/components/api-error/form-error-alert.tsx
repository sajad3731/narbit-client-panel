/**
 * Reusable, form-scoped destructive Alert for `display_type: ALERT` errors (and
 * the VALIDATION/ACTION fallbacks). Driven by the `alert` returned from
 * `useApiFormError`. Composes the `@narbit/uikit` Alert — does not duplicate it.
 */
import { Alert, AlertDescription, AlertTitle } from "@narbit/uikit";
import { CircleAlert } from "lucide-react";
import type { ApiFormAlert } from "@/lib/api/use-api-form-error";

interface FormErrorAlertProps {
  /** The alert from `useApiFormError().alert`. Renders nothing when null. */
  alert: ApiFormAlert | null;
  className?: string;
  /** RTL by default (panel is `fa`-first). */
  dir?: "rtl" | "ltr";
}

export function FormErrorAlert({
  alert,
  className,
  dir = "rtl",
}: FormErrorAlertProps) {
  if (!alert) return null;
  return (
    <Alert variant="destructive" dir={dir} className={className}>
      <CircleAlert className="h-4 w-4" />
      {alert.title ? <AlertTitle>{alert.title}</AlertTitle> : null}
      <AlertDescription>{alert.message}</AlertDescription>
    </Alert>
  );
}
