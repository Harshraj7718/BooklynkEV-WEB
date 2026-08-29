import { useMutation, useQueryClient } from "@tanstack/react-query";
import { acceptJob } from "@/api/jobs";
import { riderQueryKeys } from "@/api/queryClient";
import { haptics } from "@/utils/haptics";
import type { Job } from "@/types/job";

/**
 * The backend is the sole source of truth on whether an accept
 * succeeded — see acceptJob in src/api/jobs.ts. Duplicate acceptance
 * (double-tap, or two riders racing the same job) is prevented
 * server-side by an atomic status check; the frontend's job here is
 * just to disable the action while a request is in flight (`isPending`)
 * and to surface the backend's real conflict message when it loses a
 * race, never to guess or retry silently.
 */
export function useAcceptJob() {
  const queryClient = useQueryClient();

  return useMutation<Job, unknown, string>({
    mutationFn: (jobId: string) => acceptJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.jobsMarketplace });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.jobsMarketplaceList });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.jobsMine });
      haptics.success();
    },
    onError: () => {
      haptics.error();
    },
  });
}
