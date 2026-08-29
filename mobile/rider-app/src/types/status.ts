/**
 * Backend enum values, verbatim — from backend/app/modules/riders/enums.py
 * and the rider profile's KycStatus. Kept here so StatusBadge (and later,
 * real API-driven screens) never hardcode a guessed status set; if the
 * backend adds/renames a member, this is the one place to update.
 */
export const KYC_STATUS = ["NOT_STARTED", "PENDING", "VERIFIED", "REJECTED"] as const;
export type KycStatus = (typeof KYC_STATUS)[number];

export const KYC_DOCUMENT_STATUS = ["PENDING", "VERIFIED", "REJECTED"] as const;
export type KycDocumentStatus = (typeof KYC_DOCUMENT_STATUS)[number];

export const BOOKING_STATUS = ["PENDING", "ACTIVE", "COMPLETED", "CANCELLED"] as const;
export type BookingStatus = (typeof BOOKING_STATUS)[number];

// No PENDING/IN_PROGRESS member — a Trip row is only created at job
// completion time, not when one starts. See app/trip/active.tsx.
export const TRIP_STATUS = ["COMPLETED", "CANCELLED"] as const;
export type TripStatus = (typeof TRIP_STATUS)[number];

export const JOB_STATUS = ["OPEN", "ACCEPTED", "COMPLETED", "CANCELLED"] as const;
export type JobStatus = (typeof JOB_STATUS)[number];

export const EARNING_STATUS = ["ACCRUED", "PAID"] as const;
export type EarningStatus = (typeof EARNING_STATUS)[number];

export type AnyStatus =
  | KycStatus
  | KycDocumentStatus
  | BookingStatus
  | TripStatus
  | JobStatus
  | EarningStatus;
