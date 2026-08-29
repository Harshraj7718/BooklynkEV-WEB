/** Backend amounts are Decimal, serialized as strings or numbers over JSON — accept both. INR, matching the platform's India focus. */
export function formatCurrency(amount: string | number): string {
  const value = typeof amount === "string" ? Number(amount) : amount;
  if (!Number.isFinite(value)) return "₹0";
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}
