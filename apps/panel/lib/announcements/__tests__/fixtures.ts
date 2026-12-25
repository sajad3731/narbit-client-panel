import type { Announcement } from "../types";

let counter = 0;

export function makeAnnouncement(
  overrides: Partial<Announcement> = {}
): Announcement {
  counter += 1;
  return {
    announcement_uuid: `00000000-0000-0000-0000-${String(counter).padStart(12, "0")}`,
    announcement_type: "ALERT",
    variant_type: "INFO",
    title: null,
    description_markdown: "متن اطلاعیه",
    icon_key: null,
    image_url: null,
    is_dismissible: true,
    priority: 0,
    display_frequency_type: "EVERY_TIME",
    content_version: 1,
    route_scope_type: "ALL",
    routes: [],
    default_anchor_key: null,
    default_placement_type: null,
    actions: [],
    daily_start_time: null,
    daily_end_time: null,
    expires_at: null,
    ...overrides,
  };
}
