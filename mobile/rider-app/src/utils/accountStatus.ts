import type { UserStatus } from "@/types/auth";

export const ACCOUNT_STATUS_TONE: Record<UserStatus, "success" | "warning" | "danger" | "neutral"> = {
  ACTIVE: "success",
  PENDING: "warning",
  INACTIVE: "neutral",
  SUSPENDED: "danger",
};

/** "ACTIVE" -> "Active" */
export function formatStatusLabel(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}
