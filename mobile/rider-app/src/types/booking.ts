import type { BookingStatus } from "./status";
import type { Vehicle } from "./vehicle";

/** Mirrors BookingPublic (backend/app/modules/riders/schemas.py) exactly. */
export interface Booking {
  id: string;
  status: BookingStatus;
  booked_at: string | null;
  ended_at: string | null;
  created_at: string;
  vehicle: Vehicle;
}
