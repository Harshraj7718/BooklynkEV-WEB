import type { TripStatus } from "./status";

/**
 * Mirrors TripPublic (backend/app/modules/riders/schemas.py) exactly.
 * A Trip row is created ONLY when a job completes (RiderService.complete_job)
 * — never when one starts — so `status` is only ever COMPLETED or
 * CANCELLED (TripStatus has no PENDING/IN_PROGRESS member) and there is
 * no server concept of an in-progress trip. See useActiveJob.ts for the
 * honest client-side equivalent used before a trip exists as a Trip row.
 */
export interface Trip {
  id: string;
  job_code: string;
  job_title: string;
  pickup_location: string;
  dropoff_location: string;
  fare_amount: string;
  status: TripStatus;
  completed_at: string;
  created_at: string;
}
