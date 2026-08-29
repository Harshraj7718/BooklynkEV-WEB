import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { listMyJobs } from "@/api/jobs";
import { riderQueryKeys } from "@/api/queryClient";

/**
 * Canonical source for "every job ever assigned to this rider" (any
 * status — GET /api/rider/jobs/mine doesn't filter). Shared by the Jobs
 * tab's Accepted/Completed filters, useActiveJob (Home, Active Trip),
 * and Job Details — all reading the same react-query cache entry so an
 * accept/complete anywhere is immediately visible everywhere else.
 *
 * One page of up to 100 (the backend's own page_size ceiling) fetched
 * without infinite scroll — the same pragmatic choice already made for
 * earnings (see useHomeDashboard's `listEarnings(1, 50)`): a rider with
 * more jobs than that in their lifetime won't see the oldest ones here,
 * which is an acceptable simplification for a client-side-filtered
 * "mine" list rather than building real pagination against an endpoint
 * that mixes every status together.
 */
export function useMyJobs() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: riderQueryKeys.jobsMine,
    queryFn: () => listMyJobs(1, 100),
  });

  // Expo Router's Tabs navigator keeps inactive tabs mounted, so a plain
  // staleTime-based "refetch on mount" never fires again once a screen
  // using this hook has mounted once — see useHomeDashboard's identical
  // fix, applied here so it covers every consumer, not just Home.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.jobsMine });
    }, [queryClient]),
  );

  return query;
}
