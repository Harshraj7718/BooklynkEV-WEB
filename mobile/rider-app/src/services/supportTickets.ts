import type { SupportTicket, SupportTicketCategory } from "@/types/support";

/**
 * The integration point for a real support-ticketing backend, once one
 * exists. There is no support module anywhere in backend/app/modules/
 * today — not even the empty scaffold payments/notifications have.
 * `createSupportTicket` fails loudly rather than silently pretending to
 * succeed, per "do not implement fake support responses" — a future
 * real integration only has to build that backend module and replace
 * this function's body with a real POST to it.
 */
export class SupportBackendNotConfiguredError extends Error {
  constructor() {
    super("Support ticketing isn't connected to a backend yet — see src/services/supportTickets.ts.");
    this.name = "SupportBackendNotConfiguredError";
  }
}

export async function createSupportTicket(_payload: {
  subject: string;
  description: string;
  category: SupportTicketCategory;
}): Promise<SupportTicket> {
  throw new SupportBackendNotConfiguredError();
}

/** Reserved: would list the rider's real tickets once a backend exists — an empty list is the honest state today, not an error. */
export async function listSupportTickets(): Promise<SupportTicket[]> {
  return [];
}
