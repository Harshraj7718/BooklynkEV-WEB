import { useMutation, useQueryClient } from "@tanstack/react-query";
import { riderQueryKeys } from "@/api/queryClient";
import { bookVehicle, getCurrentVehicle } from "@/api/vehicles";
import { haptics } from "@/utils/haptics";
import type { Booking } from "@/types/booking";

/**
 * POST /api/rider/bookings settles synchronously (mock) — the response
 * is already the final ACTIVE booking, not a pending state to poll for.
 * "Never assume booking succeeded based only on frontend state" is
 * honored two ways: (1) the cache is seeded from the POST's own
 * response body — real backend data, not a locally-constructed object;
 * (2) a best-effort follow-up GET /current-vehicle re-verifies against
 * the server independently of that response. That re-check is
 * deliberately non-fatal to the mutation — a transient network blip
 * right after a successful booking shouldn't make the booking itself
 * look like it failed; it just falls back to invalidating so the next
 * real read refetches.
 */
export function useBookVehicle() {
  const queryClient = useQueryClient();

  return useMutation<Booking, unknown, string>({
    mutationFn: (evAssetId: string) => bookVehicle(evAssetId),
    onSuccess: async (data) => {
      queryClient.setQueryData(riderQueryKeys.currentVehicle, data);
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.availableVehicles });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.availableVehiclesList });

      try {
        const confirmed = await getCurrentVehicle();
        queryClient.setQueryData(riderQueryKeys.currentVehicle, confirmed);
      } catch {
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.currentVehicle });
      }
      haptics.success();
    },
    onError: () => {
      haptics.error();
    },
  });
}
