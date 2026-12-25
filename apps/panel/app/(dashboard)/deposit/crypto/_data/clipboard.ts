/** Route binding for the shared clipboard helpers. */
import {
  copyText as sharedCopyText,
  shareText as sharedShareText,
} from "../../../_shared/crypto-flow";
import { messages } from "./messages";

export function copyText(label: string, value: string): Promise<void> {
  return sharedCopyText(messages.copy, label, value);
}

export function shareText(title: string, text: string): Promise<void> {
  return sharedShareText(messages.copy, title, text);
}
