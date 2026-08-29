import { apiClient } from "./client";
import type { Payment } from "@/types/payment";
import type { Page } from "@/types/pagination";

/**
 * GET /api/rider/payments — backend/app/modules/riders/router.py. Same
 * EarningPublic shape as /earnings, filtered to PAID rows only and
 * ordered by paid_at — this is the rider's real payout history (money
 * the platform has paid them), the only "payment" concept the backend
 * currently implements. There is no separate rider-pays-platform flow;
 * see src/services/paymentGateway.ts for why.
 */
export async function listPayments(page = 1, pageSize = 20): Promise<Page<Payment>> {
  const response = await apiClient.get<Page<Payment>>("/api/rider/payments", {
    params: { page, page_size: pageSize },
  });
  return response.data;
}
