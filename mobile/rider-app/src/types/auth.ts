/**
 * Mirrors backend/app/modules/auth/schemas.py and
 * backend/app/modules/users/schemas.py exactly — verified against the
 * live router/schema source, not guessed. Field names are snake_case
 * because that's what the API actually sends/expects over the wire; do
 * not camelCase these without also mapping at the API boundary.
 */

export const ROLE_NAMES = ["SUPER_ADMIN", "ADMIN", "INVESTOR", "RIDER", "BUSINESS"] as const;
export type RoleName = (typeof ROLE_NAMES)[number];

export const USER_STATUSES = ["ACTIVE", "INACTIVE", "SUSPENDED", "PENDING"] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export interface UserPublic {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: RoleName;
  status: UserStatus;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * No `role` field — public registration always creates a RIDER account
 * server-side (backend/app/modules/auth/router.py); there is no way for
 * a client to request another role here, by design. Never add one.
 */
export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

/** Response for both /register (201) and /login (200) — includes the user. */
export interface TokenPairResponse {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  expires_in: number;
  user: UserPublic;
}

export interface RefreshRequest {
  refresh_token: string;
}

/** No `user` field — /refresh only rotates tokens, doesn't re-send the profile. */
export interface RefreshResponse {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  expires_in: number;
}

export interface LogoutRequest {
  refresh_token: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}
