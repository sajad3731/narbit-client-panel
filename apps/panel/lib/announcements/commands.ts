import type { AnnouncementAction } from "./types";

/**
 * Button commands (spec §9). The backend validates params on save, but the
 * client re-checks them: an unknown command or bad params hides the button
 * rather than doing something unexpected (forward compatibility).
 */

export type ResolvedCommand =
  | { type: "NAVIGATE"; path: string }
  | { type: "OPEN_EXTERNAL_LINK"; url: string }
  | { type: "OPEN_SUPPORT" }
  | { type: "DISMISS" };

/** In-app path: starts with a single `/` (not `//host`, not `/\host`). */
export function isRelativeAppPath(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/\\")
  );
}

export function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function resolveCommand(
  action: Pick<AnnouncementAction, "command_type" | "command_params">
): ResolvedCommand | null {
  const params = action.command_params ?? {};
  switch (action.command_type) {
    case "NAVIGATE":
      return isRelativeAppPath(params.path)
        ? { type: "NAVIGATE", path: params.path }
        : null;
    case "OPEN_EXTERNAL_LINK":
      return isHttpsUrl(params.url)
        ? { type: "OPEN_EXTERNAL_LINK", url: params.url }
        : null;
    case "OPEN_SUPPORT":
      return { type: "OPEN_SUPPORT" };
    case "DISMISS":
      return { type: "DISMISS" };
    default:
      return null;
  }
}

export interface ResolvedAction {
  action: AnnouncementAction;
  command: ResolvedCommand;
}

/** Actions with a usable command, in `action_order`, capped at `max`. */
export function resolveActions(
  actions: readonly AnnouncementAction[] | null | undefined,
  max: number
): ResolvedAction[] {
  if (!actions?.length) return [];
  return [...actions]
    .sort((a, b) => a.action_order - b.action_order)
    .flatMap((action) => {
      const command = resolveCommand(action);
      return command ? [{ action, command }] : [];
    })
    .slice(0, max);
}
