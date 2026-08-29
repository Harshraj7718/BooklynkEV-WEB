import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/api/errors";
import { riderQueryKeys } from "@/api/queryClient";
import { getCurrentVehicle } from "@/api/vehicles";
import type { Booking } from "@/types/booking";

/**
 * Single shared source of truth for "does this rider have an active
 * booking right now" — used by Home (Phase 7), the booking confirmation
 * screen, and Current EV (this phase), all reading the same react-query
 * cache entry so a booking/return made in one place is instantly
 * reflected everywhere else. GET /api/rider/current-vehicle 404s when
 * there's no active booking — that's treated as `data: null`, an
 * expected state, never surfaced as an error.
 */
export function useCurrentVehicle() {
  return useQuery<Booking | null>({
    queryKey: riderQueryKeys.currentVehicle,
    queryFn: async () => {
      try {
        return await getCurrentVehicle();
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) return null;
        throw err;
      }
    },
  });
}
