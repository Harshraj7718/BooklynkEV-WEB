/**
 * Mirrors backend/app/modules/riders/schemas.py's profile section exactly
 * (RiderProfileCreate / RiderProfileUpdate / RiderProfilePublic) —
 * verified against the live router/schema/model source, not guessed.
 * Field names are snake_case because that's what the API actually
 * sends/expects over the wire; do not camelCase these without also
 * mapping at the API boundary.
 */
import type { KycStatus } from "./status";

export interface RiderProfile {
  id: string;
  legal_name: string;
  date_of_birth: string | null;
  driving_license_number: string | null;
  address_line1: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
  kyc_status: KycStatus;
  created_at: string;
  updated_at: string;
}

/** Only `legal_name` is required — every other field is nullable server-side. */
export interface RiderProfileCreate {
  legal_name: string;
  date_of_birth?: string | null;
  driving_license_number?: string | null;
  address_line1?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string;
}

export interface RiderProfileUpdate {
  legal_name?: string;
  date_of_birth?: string | null;
  driving_license_number?: string | null;
  address_line1?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string;
}
