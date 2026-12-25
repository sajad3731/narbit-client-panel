/**
 * Form-scoped API error handling.
 *
 * Routes a thrown error envelope by its `display_type`:
 *   - TOAST      → no-op (the global QueryClient cache already toasted it; this
 *                  avoids double-surfacing).
 *   - ALERT      → form-level destructive Alert (render the returned `alert`
 *                  with <FormErrorAlert />).
 *   - VALIDATION → attach to the mapped input via `form.setError`; unmapped codes
 *                  fall back to a form-level ALERT (the envelope carries no field
 *                  name — `fieldMap` supplies it panel-side).
 *   - ACTION     → run the registered client action; unwired codes fall back to a
 *                  form-level ALERT.
 *
 * Decoupled from the dispatcher: new codes flow to the right surface by
 * `display_type` with no rewiring here.
 */
"use client";

import { useCallback, useState } from "react";
import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import { dispatchApiError } from "@narbit/data";
import { getGenericApiErrorMessage } from "./generic-message";
import {
  defaultActionRegistry,
  type ApiErrorAction,
} from "./api-error-actions";

export interface ApiFormAlert {
  /** Optional heading; when absent <FormErrorAlert /> renders message only. */
  title?: string;
  /** Localized message taken from the envelope (or the generic fallback). */
  message: string;
  /** Originating error code, when present. */
  code?: string;
}

export interface UseApiFormErrorOptions<T extends FieldValues> {
  /** VALIDATION: error `code` → form field. Unmapped codes fall back to ALERT. */
  fieldMap?: Partial<Record<string, FieldPath<T>>>;
  /** ACTION: error `code` → client action. Merged over the central registry. */
  actions?: Partial<Record<string, ApiErrorAction>>;
  /** Optional title for form-scoped ALERTs. */
  alertTitle?: string;
}

export interface UseApiFormErrorReturn {
  /** Current form-scoped ALERT, or null. Render with <FormErrorAlert />. */
  alert: ApiFormAlert | null;
  /** Clear the ALERT (e.g. on field change or resubmit). */
  clearAlert: () => void;
  /**
   * Route a thrown API error by `display_type`. Call from a mutation `onError`
   * handler or a `catch` block.
   */
  handleError: (error: unknown) => void;
}

export function useApiFormError<T extends FieldValues>(
  form: UseFormReturn<T>,
  options: UseApiFormErrorOptions<T> = {}
): UseApiFormErrorReturn {
  const { fieldMap, actions, alertTitle } = options;
  const [alert, setAlert] = useState<ApiFormAlert | null>(null);

  const clearAlert = useCallback(() => setAlert(null), []);

  const handleError = useCallback(
    (error: unknown) => {
      const fallback = getGenericApiErrorMessage();
      dispatchApiError(error, "fa", fallback, {
        // Already surfaced by the global QueryClient cache onError.
        toast: () => {},
        alert: (message, detail) =>
          setAlert({ title: alertTitle, message, code: detail.code }),
        validation: (message, detail) => {
          const field = detail.code ? fieldMap?.[detail.code] : undefined;
          if (field) {
            form.setError(field, { type: "server", message });
            setAlert(null);
          } else {
            // No field mapping → fall back to a form-level ALERT.
            setAlert({ title: alertTitle, message, code: detail.code });
          }
        },
        action: (message, detail) => {
          const handler = detail.code
            ? (actions?.[detail.code] ?? defaultActionRegistry[detail.code])
            : undefined;
          if (handler) {
            handler(detail);
          } else {
            // TODO: handle action error — no registry entry for detail.code yet.
            // Surface a form-level ALERT so the user still gets feedback.
            setAlert({ title: alertTitle, message, code: detail.code });
          }
        },
        fallback: (message) => setAlert({ title: alertTitle, message }),
      });
    },
    [actions, alertTitle, fieldMap, form]
  );

  return { alert, clearAlert, handleError };
}
