import { toast } from "sonner";
import { interpolate } from "./interpolate";

export interface ClipboardMessages {
  /** Template with a `{{label}}` placeholder. */
  success: string;
  unavailable: string;
  failed: string;
}

export async function copyText(
  messages: ClipboardMessages,
  label: string,
  value: string
): Promise<void> {
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    toast.error(messages.unavailable);
    return;
  }
  try {
    await navigator.clipboard.writeText(value);
    toast.success(interpolate(messages.success, { label }));
  } catch {
    toast.error(messages.failed);
  }
}

export async function shareText(
  messages: ClipboardMessages,
  title: string,
  text: string
): Promise<void> {
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function"
  ) {
    try {
      await navigator.share({ title, text });
      return;
    } catch {
      // User cancelled or share failed — fall through to clipboard.
    }
  }
  await copyText(messages, title, text);
}

export async function readClipboardText(): Promise<string | null> {
  if (typeof navigator === "undefined" || !navigator.clipboard?.readText) {
    return null;
  }
  try {
    const text = await navigator.clipboard.readText();
    return text.trim() || null;
  } catch {
    return null;
  }
}
