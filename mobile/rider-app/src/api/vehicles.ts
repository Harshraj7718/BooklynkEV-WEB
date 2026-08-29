import { apiClient } from "./client";
import type { Booking } from "@/types/booking";
import type { Page } from "@/types/pagination";
import type { Vehicle } from "@/types/vehicle";

export async function listAvailableVehicles(page = 1, pageSize = 20): Promise<Page<Vehicle>> {
  const response = await apiClient.get<Page<Vehicle>>("/api/rider/vehicles", {
    params: { page, page_size: pageSize },
  });
  return response.data;
}

/** Throws ApiError with status 404 when the rider has no active booking — callers treat that as "no current EV", not an error. */
export async function getCurrentVehicle(): Promise<Booking> {
  const response = await apiClient.get<Booking>("/api/rider/current-vehicle");
  return response.data;
}

/**
 * Settles synchronously — the response is already `status: "ACTIVE"`
 * (see RiderService.book_vehicle's "MOCK booking settlement" comment).
 * There is no separate payment step; the backend has no pricing or
 * payment gateway wired to bookings at all (BookingCreate is just
 * `{ev_asset_id}`), so there is nothing to charge or confirm beyond
 * this call succeeding.
 *
 * Real failure modes, all surfaced via ApiError.message (backend text
 * is already specific and user-facing, not paraphrased here):
 * - 409 "You already have an active vehicle booking..." (duplicate booking)
 * - 404 "Vehicle not found."
 * - 409 "This vehicle is not currently deployed..." (vehicle unavailable)
 * - 409 "This vehicle is currently booked by another rider." (booking conflict)
 */
export async function bookVehicle(evAssetId: string): Promise<Booking> {
  const response = await apiClient.post<Booking>("/api/rider/bookings", { ev_asset_id: evAssetId });
  return response.data;
}

export async function getBooking(bookingId: string): Promise<Booking> {
  const response = await apiClient.get<Booking>(`/api/rider/bookings/${bookingId}`);
  return response.data;
}

/**
 * The closest real equivalent to "cancel" the backend supports — there
 * is no distinct cancel-a-pending-booking endpoint (bookings never stay
 * PENDING; see bookVehicle), only "end my active booking".
 */
export async function returnCurrentVehicle(): Promise<Booking> {
  const response = await apiClient.post<Booking>("/api/rider/current-vehicle/return");
  return response.data;
}
