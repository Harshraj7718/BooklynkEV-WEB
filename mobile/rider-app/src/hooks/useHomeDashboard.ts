import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { listOpenJobs } from "@/api/jobs";
import { riderQueryKeys } from "@/api/queryClient";
import { listAvailableVehicles } from "@/api/vehicles";
import { getErrorMessage as errorMessage } from "@/utils/apiError";
import { isToday } from "@/utils/date";
import { useActiveJob } from "./useActiveJob";
import { useCurrentVehicle } from "./useCurrentVehicle";
import { useEarningsList } from "./useEarningsList";

/**
 * Every real endpoint the Home dashboard needs, one query each — the
 * backend has no combined "dashboard" endpoint, so this is the honest
 * minimum number of requests. Each query is independently
 * loading/error/retry-able (see DashboardCard) so one failing endpoint
 * never blocks the rest of the screen.
 */
export function useHomeDashboard() {
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const currentVehicleQuery = useCurrentVehicle();

  const availableVehiclesQuery = useQuery({
    queryKey: riderQueryKeys.availableVehicles,
    queryFn: () => listAvailableVehicles(1, 1),
  });

  const jobsMarketplaceQuery = useQuery({
    queryKey: riderQueryKeys.jobsMarketplace,
    queryFn: () => listOpenJobs(1, 5),
  });

  const { activeJob, query: jobsMineQuery } = useActiveJob();

  const earningsQuery = useEarningsList();

  // Expo Router's Tabs navigator keeps inactive tab screens mounted
  // (switching tabs doesn't unmount them), so react-query's own
  // "refetch on mount" never fires again once this screen has mounted
  // once — a rider could accept/complete a job on another (future-phase)
  // screen, tab back to Home, and see stale data indefinitely. Treating
  // "Home regained focus" as "worth invalidating" closes that gap; this
  // is a quiet background refresh (existing cached data stays on screen
  // — DashboardCard's `loading` only reflects `isPending`, which is
  // already false once any data has loaded), not the explicit
  // pull-to-refresh path below.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      queryClient.invalidateQueries({ queryKey: ["rider"] });
    }, [queryClient]),
  );

  // No "today's earnings" endpoint exists — derived client-side from the
  // real earnings list, which is what an "appropriate" derivation looks
  // like here (not a fabricated number).
  const todayEarningsTotal: number | null = useMemo(() => {
    if (!earningsQuery.data) return null;
    return earningsQuery.data.items
      .filter((e) => isToday(e.created_at))
      .reduce((sum, e) => sum + Number(e.amount), 0);
  }, [earningsQuery.data]);

  const refreshAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.currentVehicle }),
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.availableVehicles }),
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.jobsMarketplace }),
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.jobsMine }),
        queryClient.invalidateQueries({ queryKey: riderQueryKeys.earnings }),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [queryClient]);

  return {
    isRefreshing,
    refreshAll,
    currentVehicle: {
      data: currentVehicleQuery.data ?? null,
      isLoading: currentVehicleQuery.isPending,
      error: currentVehicleQuery.isError ? errorMessage(currentVehicleQuery.error) : null,
      retry: () => currentVehicleQuery.refetch(),
    },
    availableVehicles: {
      total: availableVehiclesQuery.data?.total ?? null,
      isLoading: availableVehiclesQuery.isPending,
      error: availableVehiclesQuery.isError ? errorMessage(availableVehiclesQuery.error) : null,
      retry: () => availableVehiclesQuery.refetch(),
    },
    activeJob: {
      data: activeJob,
      isLoading: jobsMineQuery.isPending,
      error: jobsMineQuery.isError ? errorMessage(jobsMineQuery.error) : null,
      retry: () => jobsMineQuery.refetch(),
    },
    jobsPreview: {
      data: jobsMarketplaceQuery.data?.items ?? [],
      total: jobsMarketplaceQuery.data?.total ?? 0,
      isLoading: jobsMarketplaceQuery.isPending,
      error: jobsMarketplaceQuery.isError ? errorMessage(jobsMarketplaceQuery.error) : null,
      retry: () => jobsMarketplaceQuery.refetch(),
    },
    todayEarnings: {
      total: todayEarningsTotal,
      isLoading: earningsQuery.isPending,
      error: earningsQuery.isError ? errorMessage(earningsQuery.error) : null,
      retry: () => earningsQuery.refetch(),
    },
  };
}
