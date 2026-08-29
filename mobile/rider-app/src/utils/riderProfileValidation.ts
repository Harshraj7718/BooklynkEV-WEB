/**
 * Field-level validation for the rider profile form (onboarding + edit).
 * Limits mirror backend/app/modules/riders/schemas.py's Field(...)
 * constraints exactly — only `legal_name` is actually required there,
 * so every other field here validates format/range *if filled in*
 * rather than inventing a requirement the backend doesn't enforce.
 */

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateLegalName(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Legal name is required.";
  if (trimmed.length < 2) return "Legal name must be at least 2 characters.";
  if (trimmed.length > 150) return "Legal name must be under 150 characters.";
  return null;
}

export function validateDateOfBirth(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!DATE_RE.test(trimmed)) return "Use the format YYYY-MM-DD.";
  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return "That date isn't valid.";
  const now = new Date();
  if (date.getTime() > now.getTime()) return "Date of birth can't be in the future.";
  const age = now.getFullYear() - date.getFullYear();
  if (age > 120) return "That date doesn't look right.";
  if (age < 16) return "You must be at least 16 years old.";
  return null;
}

export function validateDrivingLicense(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > 30) return "Driving license number must be under 30 characters.";
  return null;
}

export function validateAddressLine(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length > 255) return "Address must be under 255 characters.";
  return null;
}

export function validateCityOrState(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed.length > 100) return "Must be under 100 characters.";
  return null;
}

export function validatePostalCode(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > 20) return "Postal code must be under 20 characters.";
  if (!/^[A-Za-z0-9\s-]+$/.test(trimmed)) return "Postal code contains invalid characters.";
  return null;
}

export function validateCountry(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return "Country is required.";
  if (trimmed.length > 100) return "Country must be under 100 characters.";
  return null;
}

/** Empty string → undefined so we never send an accidental "" over an existing value. */
export function emptyToUndefined(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}
