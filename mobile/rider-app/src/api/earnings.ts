import { apiClient } from "./client";
import type { Earning, EarningsSummary } from "@/types/earning";
import type { Page } from "@/types/pagination";

/** All-time totals — see EarningsSummary. There's no "today"/"this week" breakdown endpoint; derive that client-side from listEarnings(). */
export async function getEarningsSummary(): Promise<EarningsSummary> {
  const response = await apiClient.get<EarningsSummary>("/api/rider/earnings/summary");
  return response.data;
}

export async function listEarnings(page = 1, pageSize = 50): Promise<Page<Earning>> {
  const response = await apiClient.get<Page<Earning>>("/api/rider/earnings", {
    params: { page, page_size: pageSize },
  });
  return response.data;
}
