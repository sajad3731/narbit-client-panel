/**
 * Wire shape of `GET /api/v1/users/{user_uuid}/announcements`
 * (`announcement-user-endpoint-spec.md` §3). Not in the generated client yet:
 * the endpoint is new, so these types are hand-written. Swap them for the
 * Orval models once the endpoint lands in `libs/data/api.yaml`.
 *
 * String unions are kept open (`| (string & {})`) where the backend may add
 * members later, so an unknown value reaches the runtime check instead of
 * failing to type-check.
 */

export type AnnouncementType = "ALERT" | "MODAL";

export type AnnouncementVariantType =
  | "INFO"
  | "SUCCESS"
  | "WARNING"
  | "ERROR"
  | "PROMO";

export type AnnouncementPlacementType =
  | "BEFORE"
  | "AFTER"
  | "PREPEND"
  | "APPEND";

export type AnnouncementDisplayFrequencyType = "ONCE" | "EVERY_TIME";

export type AnnouncementRouteScopeType = "ALL" | "SPECIFIC";

export type AnnouncementActionStyleType = "PRIMARY" | "SECONDARY" | "TEXT";

export type AnnouncementCommandType =
  | "NAVIGATE"
  | "OPEN_EXTERNAL_LINK"
  | "OPEN_SUPPORT"
  | "DISMISS";

export interface AnnouncementRoute {
  path_pattern: string;
  anchor_key?: string | null;
  placement_type?: AnnouncementPlacementType | null;
}

export interface AnnouncementAction {
  action_order: number;
  label: string;
  style_type: AnnouncementActionStyleType | (string & {});
  command_type: AnnouncementCommandType | (string & {});
  command_params?: Record<string, unknown> | null;
}

export interface Announcement {
  announcement_uuid: string;
  announcement_type: AnnouncementType;
  variant_type: AnnouncementVariantType | (string & {});
  title?: string | null;
  description_markdown: string;
  icon_key?: string | null;
  image_url?: string | null;
  is_dismissible: boolean;
  priority: number;
  display_frequency_type: AnnouncementDisplayFrequencyType;
  content_version: number;
  route_scope_type: AnnouncementRouteScopeType;
  routes?: AnnouncementRoute[] | null;
  default_anchor_key?: string | null;
  default_placement_type?: AnnouncementPlacementType | null;
  actions?: AnnouncementAction[] | null;
  /** `HH:MM:SS`, Asia/Tehran wall clock. */
  daily_start_time?: string | null;
  /** `HH:MM:SS`, Asia/Tehran wall clock; earlier than start = crosses midnight. */
  daily_end_time?: string | null;
  /** ISO datetime. */
  expires_at?: string | null;
}

export interface AnnouncementsResponse {
  items: Announcement[];
}

export type AnnouncementPlatform = "WEB" | "MOBILE_APP";
