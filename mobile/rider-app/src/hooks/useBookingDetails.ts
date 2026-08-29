import { useQuery } from "@tanstack/react-query";
import { getBooking } from "@/api/vehicles";

/**
 * Deliberately a separate request from useCurrentVehicle — this exercises
 * the real GET /api/rider/bookings/{id} endpoint (ownership-gated, ID-
 * addressable) rather than reusing the current-vehicle shortcut, so
 * "View Booking" is a genuine fetch of that specific record, not just a
 * re-render of data already on screen. Only enabled while a sheet/screen
 * actually wants it.
 */
export function useBookingDetails(bookingId: string | null) {
  return useQuery({
    queryKey: ["rider", "booking-detail", bookingId],
    queryFn: () => getBooking(bookingId as string),
    enabled: !!bookingId,
  });
}
