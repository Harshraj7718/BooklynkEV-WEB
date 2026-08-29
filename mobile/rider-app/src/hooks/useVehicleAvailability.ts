import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@/api/errors";
import { listAvailableVehicles } from "@/api/vehicles";

/**
 * There's no GET /api/rider/vehicles/{id} — the backend only exposes the
 * list (see backend/app/modules/riders/router.py). The detail screen
 * gets its initial data from route params (passed by the card that was
 * tapped, so no extra request on the common path), then re-validates
 * against the real list here: a vehicle can be booked by someone else,
 * or un-deployed, between the list render and this screen — `data` is
 * `null` once resolved if the id is no longer in the available set,
 * which the detail screen treats as "vehicle unavailable", not an error.
 * page_size=100 (the backend's max) is used deliberately so a small
 * fleet is covered in one request without inventing a filter param the
 * API doesn't have.
 */
export function useVehicleAvailability(id: string) {
  return useQuery({
    queryKey: ["rider", "vehicle-availability-check", id],
    enabled: !!id,
    queryFn: async () => {
      try {
        const page = await listAvailableVehicles(1, 100);
        return page.items.find((v) => v.id === id) ?? null;
      } catch (err) {
        throw err instanceof ApiError ? err : new ApiError("Something went wrong. Please try again.", null, "unknown_error");
      }
    },
  });
}
