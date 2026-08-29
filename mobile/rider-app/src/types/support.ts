/**
 * ARCHITECTURE RESERVATION ONLY — there is no support/ticketing module
 * anywhere in the backend. Unlike payments/notifications (each an
 * empty-but-reserved directory with a "scaffolded, not implemented"
 * README), support doesn't even have that: no backend/app/modules/support/
 * directory exists at all. These statuses/categories are this app's
 * own anticipated set, not mirrored from any real backend enum,
 * because none exists to mirror — see src/services/supportTickets.ts.
 * Nothing in this app ever constructs a SupportTicket with fabricated
 * content or a fake successful submission.
 */
export const SUPPORT_TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;
export type SupportTicketStatus = (typeof SUPPORT_TICKET_STATUSES)[number];

export const SUPPORT_TICKET_CATEGORIES = ["ACCOUNT", "BOOKING", "PAYMENT", "TECHNICAL", "OTHER"] as const;
export type SupportTicketCategory = (typeof SUPPORT_TICKET_CATEGORIES)[number];

export interface SupportTicket {
  id: string;
  subject: string;
  description: string;
  category: SupportTicketCategory;
  status: SupportTicketStatus;
  createdAt: string;
}
