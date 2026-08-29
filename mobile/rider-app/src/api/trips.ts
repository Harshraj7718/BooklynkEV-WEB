import { apiClient } from "./client";
import type { Page } from "@/types/pagination";
import type { Trip } from "@/types/trip";

/** No GET /trips/{id} exists — the detail screen is filtered client-side from this list, same pattern as vehicles. */
export async function listTrips(page = 1, pageSize = 20): Promise<Page<Trip>> {
  const response = await apiClient.get<Page<Trip>>("/api/rider/trips", {
    params: { page, page_size: pageSize },
  });
  return response.data;
}
