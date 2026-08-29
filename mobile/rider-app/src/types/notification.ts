/**
 * Backend source: backend/app/modules/notifications/ is a confirmed
 * empty scaffold (its own README says "scaffolded, not implemented") —
 * no models, schemas, or router exist. Nothing in this app ever
 * constructs a value of AppNotification with fabricated content; these
 * types document the shape a future real notifications endpoint would
 * need to return, so the UI built this phase (permission flow, list,
 * details, deep-link routing) attaches to it without a redesign.
 */
export const NOTIFICATION_CATEGORIES = ["BOOKING", "TRIP", "JOB", "PAYMENT", "KYC", "SYSTEM"] as const;
export type NotificationCategory = (typeof NOTIFICATION_CATEGORIES)[number];

/**
 * Flat shape a real push notification's `data` payload would carry —
 * kept separate from AppNotification because a push payload and a list
 * item aren't necessarily the same shape. Entity ids are reserved for
 * when detail-by-id endpoints exist for trips/jobs/payments (they
 * don't today — see notificationDeepLink.ts for why deep links
 * currently land on list screens, not detail screens).
 */
export interface NotificationDeepLinkPayload {
  category: NotificationCategory;
  jobId?: string;
  tripId?: string;
  paymentId?: string;
}

export interface AppNotification extends NotificationDeepLinkPayload {
  id: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}
