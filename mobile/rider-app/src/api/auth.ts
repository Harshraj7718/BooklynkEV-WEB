import { apiClient } from "./client";
import type {
  ChangePasswordRequest,
  LoginRequest,
  LogoutRequest,
  RefreshRequest,
  RefreshResponse,
  RegisterRequest,
  TokenPairResponse,
  UserPublic,
} from "@/types/auth";

/** Public registration — the backend defaults every new account to RIDER; there is no role field to send. */
export async function register(payload: RegisterRequest): Promise<TokenPairResponse> {
  const response = await apiClient.post<TokenPairResponse>("/api/auth/register", payload);
  return response.data;
}

export async function login(payload: LoginRequest): Promise<TokenPairResponse> {
  const response = await apiClient.post<TokenPairResponse>("/api/auth/login", payload);
  return response.data;
}

export async function refresh(payload: RefreshRequest): Promise<RefreshResponse> {
  const response = await apiClient.post<RefreshResponse>("/api/auth/refresh", payload);
  return response.data;
}

/** Idempotent server-side — safe to call even with an already-invalid refresh token. */
export async function logout(payload: LogoutRequest): Promise<void> {
  await apiClient.post("/api/auth/logout", payload);
}

export async function getCurrentUser(): Promise<UserPublic> {
  const response = await apiClient.get<UserPublic>("/api/auth/me");
  return response.data;
}

export async function changePassword(payload: ChangePasswordRequest): Promise<void> {
  await apiClient.post("/api/auth/change-password", payload);
}
