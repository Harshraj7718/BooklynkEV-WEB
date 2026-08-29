import { apiClient } from "./client";
import type { RiderProfile, RiderProfileCreate, RiderProfileUpdate } from "@/types/rider";

/** 404 ("not_found") is the documented signal for "this rider hasn't onboarded yet" — see RiderService.get_profile_for_user. */
export async function getProfile(): Promise<RiderProfile> {
  const response = await apiClient.get<RiderProfile>("/api/rider/profile");
  return response.data;
}

export async function createProfile(payload: RiderProfileCreate): Promise<RiderProfile> {
  const response = await apiClient.post<RiderProfile>("/api/rider/profile", payload);
  return response.data;
}

export async function updateProfile(payload: RiderProfileUpdate): Promise<RiderProfile> {
  const response = await apiClient.patch<RiderProfile>("/api/rider/profile", payload);
  return response.data;
}
