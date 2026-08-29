import { useMutation, useQueryClient } from "@tanstack/react-query";
import { riderQueryKeys } from "@/api/queryClient";
import { returnCurrentVehicle } from "@/api/vehicles";
import { haptics } from "@/utils/haptics";
import type { Booking } from "@/types/booking";

/**
 * The closest real "cancel" the backend supports — see returnCurrentVehicle
 * in src/api/vehicles.ts. Ends the active booking (COMPLETED); the freed
 * vehicle should reappear in the available list, so that cache is
 * invalidated too, not just current-vehicle.
 */
export function useReturnVehicle() {
  const queryClient = useQueryClient();

  return useMutation<Booking, unknown, void>({
    mutationFn: () => returnCurrentVehicle(),
    // The returned (now-COMPLETED) booking isn't cached under
    // currentVehicle — GET /current-vehicle 404s once nothing is
    // active, so `null` is the correct "no current EV" cache state.
    onSuccess: () => {
      queryClient.setQueryData(riderQueryKeys.currentVehicle, null);
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.availableVehicles });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.availableVehiclesList });
      haptics.success();
    },
    onError: () => {
      haptics.error();
    },
  });
}
