import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef } from "react";
import { listPayments } from "@/api/payments";
import { riderQueryKeys } from "@/api/queryClient";
import { listTrips } from "@/api/trips";
import type { Payment } from "@/types/payment";

const PAGE_SIZE = 20;

/** A payment decorated with the job identity of its trip, when known. */
export interface PaymentWithTrip extends Payment {
  jobTitle: string | null;
  jobCode: string | null;
}

/**
 * Real pagination against GET /api/rider/payments — same trip-title
 * join as useEarningsHistory (Phase 13) and for the same reason:
 * EarningPublic only carries `trip_id`, no job title/route.
 */
export function usePaymentHistory() {
  const queryClient = useQueryClient();

  const query = useInfiniteQuery({
    queryKey: riderQueryKeys.paymentsHistoryList,
    queryFn: ({ pageParam }) => listPayments(pageParam, PAGE_SIZE),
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

  const payments: PaymentWithTrip[] = useMemo(() => {
    const items = query.data?.pages.flatMap((p) => p.items) ?? [];
    return items.map((p) => {
      const trip = tripById.get(p.trip_id);
      return { ...p, jobTitle: trip?.job_title ?? null, jobCode: trip?.job_code ?? null };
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
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.paymentsHistoryList });
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.tripsLookup });
    }, [queryClient]),
  );

  return {
    payments,
    total,
    isLoading: query.isPending,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  };
}
