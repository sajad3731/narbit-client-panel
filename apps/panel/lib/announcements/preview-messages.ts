import type { Announcement } from "./types";
import {
  PREVIEW_MESSAGE,
  isTrustedPreviewEvent,
  parsePreviewInit,
  type PreviewOutboundMessage,
} from "./preview-protocol";

export interface PreviewChannel {
  /** Handles one `message` event; ignores anything not from the admin. */
  onMessage: (event: Pick<MessageEvent, "origin" | "source" | "data">) => void;
  post: (message: PreviewOutboundMessage) => void;
}

/**
 * The preview side of the admin ⇄ panel channel, kept free of React so the
 * origin checks can be tested directly. `parent` is the framing window;
 * replies always go to it with `targetOrigin = adminOrigin`.
 */
export function createPreviewChannel(options: {
  adminOrigin: string;
  parent: Window;
  onDraft: (announcement: Announcement) => void;
}): PreviewChannel {
  const { adminOrigin, parent, onDraft } = options;
  const post = (message: PreviewOutboundMessage) => {
    parent.postMessage(message, adminOrigin);
  };
  return {
    post,
    onMessage(event) {
      if (!isTrustedPreviewEvent(event, adminOrigin, parent)) return;
      const init = parsePreviewInit(event.data);
      if (!init) return;
      if (!init.announcement) {
        post({ type: PREVIEW_MESSAGE.ERROR, reason: "INVALID_ANNOUNCEMENT" });
        return;
      }
      onDraft(init.announcement);
      post({ type: PREVIEW_MESSAGE.READY });
    },
  };
}
