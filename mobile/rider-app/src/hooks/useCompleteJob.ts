import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeJob } from "@/api/jobs";
import { riderQueryKeys } from "@/api/queryClient";
import { haptics } from "@/utils/haptics";
import type { Job } from "@/types/job";

/**
 * The only way a Trip (and its RiderEarning) comes into existence — see
 * RiderService.complete_job. Invalidates jobsMine (the accepted job
 * disappears), trips (the new Trip now shows in history), and earnings
 * (a new PAID earning was just created) so every screen reading those
 * reflects the real post-completion state, not stale cached data.
 */
export function useCompleteJob() {
  const queryClient = useQueryClient();

  return useMutation<Job, unknown, string>({
    mutationFn: (jobId: string) => completeJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.jobsMine });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.trips });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.tripsLookup });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.earnings });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.earningsSummary });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.earningsHistoryList });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.paymentsHistoryList });
      haptics.success();
    },
    onError: () => {
      haptics.error();
    },
  });
}
