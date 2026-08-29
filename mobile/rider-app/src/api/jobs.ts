import { apiClient } from "./client";
import type { Job } from "@/types/job";
import type { Page } from "@/types/pagination";

export async function listOpenJobs(page = 1, pageSize = 20): Promise<Page<Job>> {
  const response = await apiClient.get<Page<Job>>("/api/rider/jobs/marketplace", {
    params: { page, page_size: pageSize },
  });
  return response.data;
}

/** All jobs ever assigned to the caller, any status — callers filter client-side (e.g. status === "ACCEPTED" for an in-progress job). */
export async function listMyJobs(page = 1, pageSize = 20): Promise<Page<Job>> {
  const response = await apiClient.get<Page<Job>>("/api/rider/jobs/mine", {
    params: { page, page_size: pageSize },
  });
  return response.data;
}

/**
 * Backend enforces the "no duplicate acceptance" rule atomically: it
 * only succeeds if the job is still OPEN (ConflictError otherwise, e.g.
 * a race with another rider) and only if the caller holds an active
 * vehicle booking. The response is the real post-accept job — never
 * construct an "accepted" job locally.
 */
export async function acceptJob(jobId: string): Promise<Job> {
  const response = await apiClient.post<Job>(`/api/rider/jobs/${jobId}/accept`);
  return response.data;
}

/**
 * Ends the rider's active trip for real — RiderService.complete_job creates
 * the actual Trip row (and a PAID RiderEarning) synchronously. This is the
 * one and only way a Trip record comes into existence; there's no separate
 * "start trip" call, so an ACCEPTED job IS the trip until this is called.
 */
export async function completeJob(jobId: string): Promise<Job> {
  const response = await apiClient.post<Job>(`/api/rider/jobs/${jobId}/complete`);
  return response.data;
}
