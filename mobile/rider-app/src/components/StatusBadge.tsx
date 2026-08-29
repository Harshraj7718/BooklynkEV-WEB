import { Badge } from "./Badge";
import type { AnyStatus } from "@/types/status";

type Tone = "neutral" | "accent" | "danger" | "warning" | "success";

const TONE_BY_STATUS: Record<AnyStatus, Tone> = {
  // KYC (profile-level) + KYC document
  NOT_STARTED: "neutral",
  PENDING: "warning",
  VERIFIED: "success",
  REJECTED: "danger",
  // Booking / Job (shared members deduped by object key)
  ACTIVE: "accent",
  COMPLETED: "success",
  CANCELLED: "danger",
  OPEN: "accent",
  ACCEPTED: "accent",
  // Earning
  ACCRUED: "warning",
  PAID: "success",
};

const LABEL_OVERRIDES: Partial<Record<AnyStatus, string>> = {
  NOT_STARTED: "Not started",
};

interface StatusBadgeProps {
  status: AnyStatus;
}

/** Maps a real backend enum value to a colored Badge — never invents statuses the backend doesn't have. */
export function StatusBadge({ status }: StatusBadgeProps) {
  const label = LABEL_OVERRIDES[status] ?? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ");
  return <Badge label={label} tone={TONE_BY_STATUS[status]} />;
}
