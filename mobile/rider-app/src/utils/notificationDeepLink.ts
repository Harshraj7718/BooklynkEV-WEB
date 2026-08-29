import type { Href } from "expo-router";
import type { NotificationDeepLinkPayload } from "@/types/notification";

/**
 * Maps a notification's category to the screen it should open when
 * tapped. Every other detail screen in this app (trip/job/payment) has
 * no GET-by-id backend endpoint — they're filled from the params the
 * list row that was tapped passed in, which a push notification simply
 * can't supply (a push payload only carries small fields like an id).
 * So rather than deep-link to e.g. /job/[id] with an id and nothing
 * else — which would just render that screen's "invalid or incomplete
 * link" error state — this deliberately lands on the relevant list
 * screen instead, which is honest given what the backend and the rest
 * of this app's architecture actually support today.
 */
export function getNotificationRoute(payload: NotificationDeepLinkPayload): Href {
  switch (payload.category) {
    case "BOOKING":
      return "/vehicle/current";
    case "TRIP":
      return "/trip/history";
    case "JOB":
      return "/jobs";
    case "PAYMENT":
      return "/payments";
    case "KYC":
      return "/documents";
    case "SYSTEM":
      return "/notifications";
    default:
      return "/notifications";
  }
}
