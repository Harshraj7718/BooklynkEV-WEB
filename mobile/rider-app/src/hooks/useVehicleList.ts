import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { ApiError } from "@/api/errors";
import { riderQueryKeys } from "@/api/queryClient";
import { listAvailableVehicles } from "@/api/vehicles";
import type { Vehicle } from "@/types/vehicle";

const PAGE_SIZE = 20;

export type VehicleSort = "model-asc" | "model-desc";

/**
 * Backend has no search/filter/sort query params on GET /api/rider/vehicles
 * (only page/page_size — see backend/app/modules/riders/router.py) and
 * VehiclePublic exposes only id/asset_code/model_name/registration_number
 * (deliberately excludes price/status/owner — investor-facing fields a
 * rider shouldn't see). So: pagination is real (useInfiniteQuery against
 * the real endpoint); search/filter/sort are client-side derivations over
 * whatever pages have been loaded so far — the honest equivalent given
 * what the backend actually returns, not a fabricated capability.
 */
export function useVehicleList() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [modelFilter, setModelFilter] = useState<string | null>(null);
  const [sort, setSort] = useState<VehicleSort>("model-asc");

  const query = useInfiniteQuery({
    queryKey: riderQueryKeys.availableVehiclesList,
    queryFn: ({ pageParam }) => listAvailableVehicles(pageParam, PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const fetchedCount = allPages.reduce((sum, p) => sum + p.items.length, 0);
      return fetchedCount < lastPage.total ? allPages.length + 1 : undefined;
    },
  });

  // This hook is used from both app/vehicle/index.tsx (a pushed stack
  // screen) and the "Vehicles" tab — Expo Router's Tabs navigator keeps
  // inactive tabs mounted, so a plain staleTime-based "refetch on mount"
  // never fires again once the tab has mounted once. Availability
  // changes in real time (another rider booking a vehicle), so
  // invalidating on every focus keeps the list honest without requiring
  // a manual pull-to-refresh. See useHomeDashboard's identical fix.
  const isFirstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (isFirstFocus.current) {
        isFirstFocus.current = false;
        return;
      }
      queryClient.invalidateQueries({ queryKey: riderQueryKeys.availableVehiclesList });
    }, [queryClient]),
  );

  const allVehicles: Vehicle[] = useMemo(
    () => query.data?.pages.flatMap((p) => p.items) ?? [],
    [query.data],
  );

  const total = query.data?.pages[0]?.total ?? 0;

  // Real, distinct model names actually present in the loaded results —
  // never a fabricated category list.
  const availableModels = useMemo(() => {
    const names = new Set(allVehicles.map((v) => v.model_name));
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [allVehicles]);

  const visibleVehicles = useMemo(() => {
    const term = search.trim().toLowerCase();
    let result = allVehicles.filter((v) => {
      if (modelFilter && v.model_name !== modelFilter) return false;
      if (!term) return true;
      return (
        v.model_name.toLowerCase().includes(term) ||
        v.asset_code.toLowerCase().includes(term) ||
        (v.registration_number?.toLowerCase().includes(term) ?? false)
      );
    });
    result = [...result].sort((a, b) =>
      sort === "model-asc" ? a.model_name.localeCompare(b.model_name) : b.model_name.localeCompare(a.model_name),
    );
    return result;
  }, [allVehicles, search, modelFilter, sort]);

  return {
    vehicles: visibleVehicles,
    loadedCount: allVehicles.length,
    total,
    availableModels,
    search,
    setSearch,
    modelFilter,
    setModelFilter,
    sort,
    setSort,
    isLoading: query.isPending,
    isError: query.isError,
    error: query.isError ? (query.error instanceof ApiError ? query.error.message : "Something went wrong. Please try again.") : null,
    refetch: query.refetch,
    isRefetching: query.isRefetching,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  };
}
