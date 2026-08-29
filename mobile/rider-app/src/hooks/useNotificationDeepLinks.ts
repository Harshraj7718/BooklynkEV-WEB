import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { NOTIFICATION_CATEGORIES, type NotificationDeepLinkPayload } from "@/types/notification";
import { getNotificationRoute } from "@/utils/notificationDeepLink";

function isNotificationCategory(value: unknown): value is NotificationDeepLinkPayload["category"] {
  return typeof value === "string" && (NOTIFICATION_CATEGORIES as readonly string[]).includes(value);
}

/**
 * Real listener wiring, mounted once at the root layout. No push
 * notification is sent by anything today (see pushRegistration.ts —
 * there's no backend to send one), but if a notification ever does
 * arrive — a locally scheduled one during development, or a real push
 * once the backend module exists — tapping it routes to the right
 * screen via getNotificationRoute. The payload is untyped JSON off the
 * wire, so its `category` field is checked against the known set
 * before trusting it; anything else is ignored rather than guessed at.
 */
export function useNotificationDeepLinks() {
  const router = useRouter();

  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as Record<string, unknown> | undefined;
      if (!data || !isNotificationCategory(data.category)) return;

      router.push(
        getNotificationRoute({
          category: data.category,
          jobId: typeof data.jobId === "string" ? data.jobId : undefined,
          tripId: typeof data.tripId === "string" ? data.tripId : undefined,
          paymentId: typeof data.paymentId === "string" ? data.paymentId : undefined,
        }),
      );
    });

    return () => subscription.remove();
  }, [router]);
}
