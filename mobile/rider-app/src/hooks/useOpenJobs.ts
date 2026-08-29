import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef } from "react";
import { listOpenJobs } from "@/api/jobs";
import { riderQueryKeys } from "@/api/queryClient";
import type { Job } from "@/types/job";

const PAGE_SIZE = 20;

/**
 * Real pagination against GET /api/rider/jobs/marketplace — no search/
 * filter/sort param exists there (only page/page_size), same as
 * vehicles (Phase 8) and trips (Phase 11), so none is offered here.
 */
export function useOpenJobs() {
  const queryClient = useQueryClient();

  const query = useInfiniteQuery({
    queryKey: riderQueryKeys.jobsMarketplaceList,
    queryFn: ({ pageParam }) => listOpenJobs(pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const fetchedCount = allPages.reduce((sum, p) => sum + p.items.length, 0);
      return fetchedCount < lastPage.total ? allPages.length + 1 : undefined;
    },
  });

  const jobs: Job[] = useMemo(() => query.data?.pages.flatMap((p) => p.items) ?? [], [query.data]);
  const total = query.data?.pages[0]?.total ?? 0;

  // The open marketplace changes as other riders accept jobs — refetch
  // on every return to this tab, same fix as Phase 8/11's list screens.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.jobsMarketplaceList });
    }, [queryClient]),
  );

  return {
    jobs,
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
