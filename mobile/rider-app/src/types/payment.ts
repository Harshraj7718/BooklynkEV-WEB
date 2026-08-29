import type { Earning } from "./earning";

/**
 * The backend's only real "payment" data today: GET /api/rider/payments
 * returns the exact same EarningPublic shape as /earnings, filtered to
 * PAID rows — i.e. payouts the platform has made to this rider. This
 * alias exists so Payments-screen code reads as payments, not earnings,
 * without duplicating the shape.
 */
export type Payment = Earning;

/**
 * ARCHITECTURE RESERVATION ONLY — nothing in this app ever constructs a
 * value of these types, and no code path calls a real gateway.
 *
 * backend/app/modules/payments/ is a structural placeholder: an empty
 * __init__.py and a README stating "scaffolded, not implemented" — no
 * models, schemas, or router exist. There is no rider-pays-platform
 * flow anywhere in this system: EV bookings have no price field
 * (VehiclePublic deliberately excludes investor-facing price/returns —
 * see backend/app/modules/riders/schemas.py), and vehicle_bookings has
 * no fee/payment_status column. Riders are only ever paid (via
 * RiderEarning), never charged.
 *
 * These types document the shape a *future* real integration (e.g. a
 * Razorpay/Stripe-style order+intent flow) would need, so that phase
 * can drop in without a UI redesign. Until then, every payment-status
 * UI in this app reads real backend fields only — see
 * src/services/paymentGateway.ts for the enforced "not configured"
 * boundary.
 */
export interface PaymentGatewayIntent {
  /** Opaque id from the gateway, e.g. a Razorpay order_id or Stripe PaymentIntent id. */
  intentId: string;
  /** Client-side token the gateway SDK needs to collect payment details itself — this app never touches raw card data, only this token. */
  clientSecret: string;
  amountMinorUnits: number;
  currency: string;
  status: "created" | "requires_action" | "succeeded" | "failed" | "cancelled";
  /** Which reservation/fee this intent is for, once such a concept exists server-side. */
  purpose: "booking_fee" | "rental_fee" | "other";
}

export interface PaymentGatewayName {
  provider: "razorpay" | "stripe" | "none";
}
