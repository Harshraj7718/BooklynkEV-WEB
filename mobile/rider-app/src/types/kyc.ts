/**
 * Mirrors backend/app/modules/riders/{enums,schemas}.py's KYC document
 * section exactly — verified against the live source, not guessed.
 * `KycDocumentStatus` (per-document: PENDING/VERIFIED/REJECTED) and
 * `KycStatus` (profile-level: NOT_STARTED/PENDING/VERIFIED/REJECTED)
 * already live in src/types/status.ts; imported from there rather than
 * redefined here.
 */
import type { KycDocumentStatus } from "./status";

export const KYC_DOCUMENT_TYPES = ["DRIVING_LICENSE", "AADHAAR", "PAN", "VEHICLE_INSURANCE", "OTHER"] as const;
export type KycDocumentType = (typeof KYC_DOCUMENT_TYPES)[number];

export interface KycDocument {
  id: string;
  document_type: KycDocumentType;
  file_reference: string;
  status: KycDocumentStatus;
  created_at: string;
}

/**
 * `file_reference` is metadata only — see RiderService.submit_kyc_document
 * and the KycDocument model docstring: "No file storage service is
 * integrated yet." There is no endpoint that accepts real file bytes.
 */
export interface KycDocumentCreate {
  document_type: KycDocumentType;
  file_reference: string;
}
