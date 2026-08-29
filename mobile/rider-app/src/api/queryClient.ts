import { QueryClient } from "@tanstack/react-query";

/**
 * Single shared cache for every screen's server-state reads (Home,
 * Vehicles/My EV, Jobs, Trips, and Earnings all share it).
 *
 * `staleTime` of 30s means navigating back to a screen within that
 * window reuses the cached result instantly instead of re-fetching —
 * the main "optimize API calls" lever for a dashboard aggregating
 * several endpoints. `retry: 1` avoids hammering a genuinely-down
 * backend while still absorbing one transient blip.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/** Shared query key roots — keeps cache keys consistent across screens/phases instead of ad hoc string literals. */
export const riderQueryKeys = {
  currentVehicle: ["rider", "current-vehicle"] as const,
  /** Cheap page_size=1 fetch, just for Home's "EVs available" count — see useHomeDashboard. */
  availableVehicles: ["rider", "available-vehicles"] as const,
  /** Full paginated browse list (Phase 8) — a distinct key because useInfiniteQuery's cached shape ({pages, pageParams}) differs from the plain Page<Vehicle> the count query above caches. */
  availableVehiclesList: ["rider", "available-vehicles-list"] as const,
  jobsMarketplace: ["rider", "jobs-marketplace"] as const,
  /** Full paginated marketplace browse (Phase 12) — useInfiniteQuery, same shape distinction as availableVehiclesList. */
  jobsMarketplaceList: ["rider", "jobs-marketplace-list"] as const,
  jobsMine: ["rider", "jobs-mine"] as const,
  /** Canonical "recent earnings" list (Phase 13) — plain useQuery, page_size=100, source for Home's and Earnings' today/week/month derivations. */
  earnings: ["rider", "earnings"] as const,
  /** All-time backend-computed totals (GET /earnings/summary) — the authoritative source for "Total earnings", never derived client-side. */
  earningsSummary: ["rider", "earnings-summary"] as const,
  /** Full paginated transaction history (Phase 13) — useInfiniteQuery, same shape distinction as availableVehiclesList. */
  earningsHistoryList: ["rider", "earnings-history-list"] as const,
  /** Paginated GET /api/rider/payments (Phase 14) — a distinct key from earningsHistoryList even though both wrap EarningPublic, since /payments is PAID-only and separately paginated. */
  paymentsHistoryList: ["rider", "payments-history-list"] as const,
  /** Paginated trip history (Phase 11) — useInfiniteQuery, same shape distinction as availableVehiclesList. */
  trips: ["rider", "trips"] as const,
  /** Recent trips (Phase 13) used only to look up job_title/job_code for an earning's trip_id — not the Trip History screen's own list. */
  tripsLookup: ["rider", "trips-lookup"] as const,
};
