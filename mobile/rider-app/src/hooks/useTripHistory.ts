import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef } from "react";
import { listTrips } from "@/api/trips";
import { riderQueryKeys } from "@/api/queryClient";
import type { Trip } from "@/types/trip";

const PAGE_SIZE = 20;

/** Real pagination against GET /api/rider/trips — no search/filter/sort param exists or was asked for here, unlike vehicles (Phase 8). */
export function useTripHistory() {
  const queryClient = useQueryClient();

  const query = useInfiniteQuery({
    queryKey: riderQueryKeys.trips,
    queryFn: ({ pageParam }) => listTrips(pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const fetchedCount = allPages.reduce((sum, p) => sum + p.items.length, 0);
      return fetchedCount < lastPage.total ? allPages.length + 1 : undefined;
    },
  });

  const trips: Trip[] = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);
  const total = query.data?.pages[0]?.total ?? 0;

  // Same "Tabs/Stack screens don't reliably remount on revisit" gap
  // fixed since Phase 7 — completing a trip elsewhere should be visible
  // here without a manual pull-to-refresh.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.trips });
    }, [queryClient]),
  );

  return {
    trips,
    total,
    isLoading: query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    isRefetching: query.isRefetching,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  };
}
