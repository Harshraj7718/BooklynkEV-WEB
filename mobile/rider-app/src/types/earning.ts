import type { EarningStatus } from "./status";

/** Mirrors EarningPublic (backend/app/modules/riders/schemas.py) exactly. `amount` is a Decimal, serialized as a JSON string. */
export interface Earning {
  id: string;
  trip_id: string;
  amount: string;
  status: EarningStatus;
  paid_at: string | null;
  created_at: string;
}

/** Mirrors EarningsSummary exactly — all-time totals, not a per-period breakdown (the backend has no daily aggregation endpoint). */
export interface EarningsSummary {
  total_earned: string;
  total_paid: string;
  trip_count: number;
}
