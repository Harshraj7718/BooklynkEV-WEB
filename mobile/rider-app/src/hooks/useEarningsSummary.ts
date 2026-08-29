import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { getEarningsSummary } from "@/api/earnings";
import { riderQueryKeys } from "@/api/queryClient";

/** GET /api/rider/earnings/summary — the real, backend-computed all-time totals (total_earned, total_paid, trip_count). Never derived client-side. */
export function useEarningsSummary() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: riderQueryKeys.earningsSummary,
    queryFn: () => getEarningsSummary(),
  });

  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.earningsSummary });
    }, [queryClient]),
  );

  return query;
}
