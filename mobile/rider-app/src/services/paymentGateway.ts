import type { PaymentGatewayIntent } from "@/types/payment";

/**
 * The integration point for a real payment gateway, once one exists.
 *
 * backend/app/modules/payments/ is presently an empty scaffold (see its
 * README — "scaffolded, not implemented"), so there is nothing for this
 * service to call. Every function below is a stub that fails loudly
 * rather than silently pretending to work, so a future real
 * integration only has to:
 *   1. Implement the backend payments module (create-order/intent +
 *      webhook-verified confirmation endpoints).
 *   2. Replace the body of `createPaymentIntent`/`confirmPayment` below
 *      with real calls to those endpoints.
 *   3. Wire the gateway's own SDK (e.g. Razorpay Checkout, Stripe
 *      PaymentSheet) into the UI to collect card details directly —
 *      this app must never collect or transmit raw card/CVV/bank
 *      credentials itself, only hand off to the gateway SDK and receive
 *      back an opaque token/intent id.
 * No other file in this app should ever construct a "successful
 * payment" outside of what this module (once real) returns.
 */

export class PaymentGatewayNotConfiguredError extends Error {
  constructor() {
    super("No payment gateway is integrated yet — see src/services/paymentGateway.ts.");
    this.name = "PaymentGatewayNotConfiguredError";
  }
}

/** Single toggle a future integration flips once the backend payments module and a real gateway are wired up. */
export function isPaymentGatewayConfigured(): boolean {
  return false;
}

/** Reserved: would call POST /api/rider/payments/intents (or similar) once that endpoint exists. */
export async function createPaymentIntent(): Promise<PaymentGatewayIntent> {
  throw new PaymentGatewayNotConfiguredError();
}

/**
 * Reserved: a payment must never be treated as successful based on
 * client-side gateway SDK state alone — this would call a backend
 * endpoint that itself verifies the result with the gateway (e.g. a
 * webhook-confirmed signature) before returning success.
 */
export async function confirmPayment(_intentId: string): Promise<never> {
  throw new PaymentGatewayNotConfiguredError();
}
