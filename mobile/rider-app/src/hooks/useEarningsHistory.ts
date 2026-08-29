import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef } from "react";
import { listEarnings } from "@/api/earnings";
import { riderQueryKeys } from "@/api/queryClient";
import { listTrips } from "@/api/trips";
import type { Earning } from "@/types/earning";

const PAGE_SIZE = 20;

/** An earning decorated with the job identity of its trip, when known. */
export interface EarningWithTrip extends Earning {
  jobTitle: string | null;
  jobCode: string | null;
}

/**
 * Real pagination against GET /api/rider/earnings — no date-range query
 * param exists there (only page/page_size), so date filtering (see the
 * Earnings screen) is a client-side derivation over whatever pages have
 * been loaded so far, same honest approach as vehicles (Phase 8).
 *
 * EarningPublic only carries `trip_id`, no job title/route — this hook
 * separately fetches recent trips (which do carry job_title/job_code,
 * see TripPublic) and joins them client-side purely for display. It's a
 * real join across two real endpoints, not fabricated data; when a
 * trip isn't in the lookup's loaded set (a very old trip beyond its
 * page_size ceiling), the row just falls back to showing the trip id.
 */
export function useEarningsHistory() {
  const queryClient = useQueryClient();

  const query = useInfiniteQuery({
    queryKey: riderQueryKeys.earningsHistoryList,
    queryFn: ({ pageParam }) => listEarnings(pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const fetchedCount = allPages.reduce((sum, p) => sum + p.items.length, 0);
      return fetchedCount < lastPage.total ? allPages.length + 1 : undefined;
    },
  });

  const tripsLookup = useQuery({
    queryKey: riderQueryKeys.tripsLookup,
    queryFn: () => listTrips(1, 100),
  });

  const tripById = useMemo(() => {
    const map = new Map<string, { job_title: string; job_code: string }>();
    for (const t of tripsLookup.data?.items ?? []) {
      map.set(t.id, { job_title: t.job_title, job_code: t.job_code });
    }
    return map;
  }, [tripsLookup.data]);

  const earnings: EarningWithTrip[] = useMemo(() => {
    const items = query.data?.pages.flatMap((p) => p.items) ?? [];
    return items.map((e) => {
      const trip = tripById.get(e.trip_id);
      return { ...e, jobTitle: trip?.job_title ?? null, jobCode: trip?.job_code ?? null };
    });
  }, [query.data, tripById]);

  const total = query.data?.pages[0]?.total ?? 0;

  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.earningsHistoryList });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.tripsLookup });
    }, [queryClient]),
  );

  return {
    earnings,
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
