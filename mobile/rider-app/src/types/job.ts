import type { JobStatus } from "./status";

/**
 * Mirrors JobPublic (backend/app/modules/riders/schemas.py) exactly.
 * Never includes `assigned_rider_profile_id` — the marketplace listing
 * must not reveal which other rider (if any) holds a job.
 * `fare_amount` is a Decimal, serialized as a JSON string over the wire.
 */
export interface Job {
  id: string;
  job_code: string;
  title: string;
  description: string | null;
  pickup_location: string;
  dropoff_location: string;
  fare_amount: string;
  status: JobStatus;
  accepted_at: string | null;
  completed_at: string | null;
  created_at: string;
}
