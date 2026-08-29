import { useMemo } from "react";
import { useMyJobs } from "./useMyJobs";
import type { Job } from "@/types/job";

/**
 * Single shared source of truth for "the job the rider is currently on"
 * — used by Home (Phase 7), the Active Trip screen (Phase 11), and the
 * Jobs tab (Phase 12), all deriving from the same useMyJobs cache entry.
 * There is no backend concept of an in-progress trip (a Trip row is
 * only created at job completion — see src/types/trip.ts), so the
 * honest equivalent is "a job I've accepted but not yet completed".
 */
export function useActiveJob() {
  const query = useMyJobs();

  const activeJob: Job | null = useMemo(() => {
    const jobs = query.data?.items ?? [];
    return jobs.find((j) => j.status === "ACCEPTED") ?? null;
  }, [query.data]);

  return { activeJob, query };
}
