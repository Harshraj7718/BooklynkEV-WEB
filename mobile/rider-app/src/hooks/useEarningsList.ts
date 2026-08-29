import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { listEarnings } from "@/api/earnings";
import { riderQueryKeys } from "@/api/queryClient";

/**
 * Canonical "recent earnings" source — up to 100 (the backend's own
 * page_size ceiling), newest first. There's no daily/weekly/monthly
 * aggregation endpoint, so Home's "Today's earnings" and the Earnings
 * tab's Today/Week/Month tiles both derive from this same cache entry
 * rather than each fetching independently. A rider with more than 100
 * lifetime earnings won't have their oldest ones counted here — an
 * accepted simplification (same one already made for jobs/trips in
 * earlier phases) that only matters for a very high-volume rider, and
 * never affects "Total earnings" (that comes from the real backend
 * summary — see useEarningsSummary).
 */
export function useEarningsList() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: riderQueryKeys.earnings,
    queryFn: () => listEarnings(1, 100),
  });

  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.earnings });
    }, [queryClient]),
  );

  return query;
}
