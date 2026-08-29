import { useRouter } from "expo-router";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { Input } from "./Input";
import { ListSkeleton } from "./ListSkeleton";
import { LoadingSpinner } from "./LoadingSpinner";
import { VehicleCard } from "./VehicleCard";
import { useVehicleList } from "@/hooks/useVehicleList";
import { useTheme } from "@/theme";

/**
 * Shared between app/vehicle/index.tsx (the "Find EV" quick-action /
 * Home dashboard entry point, a pushed stack screen) and
 * app/(tabs)/vehicles.tsx (the bottom-tab entry point) — same real data,
 * same search/filter/sort/pagination, two navigational doors into it.
 */
export function VehicleBrowser() {
  const { colors, radius, spacing, typography } = useTheme();
  const router = useRouter();
  const list = useVehicleList();

  if (list.isLoading) {
    return <ListSkeleton />;
  }

  if (list.isError) {
    return <ErrorState message={list.error ?? undefined} onRetry={() => list.refetch()} />;
  }

  return (
    <View style={styles.flex}>
      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md, paddingBottom: spacing.md }}>
        <Input
          placeholder="Search by model, registration…"
          value={list.search}
          onChangeText={list.setSearch}
          autoCapitalize="none"
        />

        {list.availableModels.length > 1 ? (
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={["All", ...list.availableModels]}
            keyExtractor={(item) => item}
            contentContainerStyle={{ gap: spacing.sm }}
            renderItem={({ item }) => {
              const active = item === "All" ? list.modelFilter === null : list.modelFilter === item;
              return (
                <Pressable
                  onPress={() => list.setModelFilter(item === "All" ? null : item)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.chip,
                    {
                      borderRadius: radius.full,
                      paddingHorizontal: spacing.md,
                      backgroundColor: active ? colors.accent : colors.surface,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Text style={[typography.caption, { color: active ? colors.textOnAccent : colors.textSecondary }]}>
                    {item}
                  </Text>
                </Pressable>
              );
            }}
          />
        ) : null}

        <View style={styles.sortRow}>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {list.total} EV{list.total === 1 ? "" : "s"} available
          </Text>
          <Pressable
            onPress={() => list.setSort(list.sort === "model-asc" ? "model-desc" : "model-asc")}
            accessibilityRole="button"
            style={[styles.sortButton, { gap: spacing.xs }]}
          >
            <Text style={[typography.caption, { color: colors.accent }]}>
              Model {list.sort === "model-asc" ? "A–Z" : "Z–A"}
            </Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={list.vehicles}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.md, flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={list.isRefetching} onRefresh={() => list.refetch()} tintColor={colors.accent} />
        }
        renderItem={({ item }) => (
          <VehicleCard
            vehicle={{
              id: item.id,
              assetCode: item.asset_code,
              modelName: item.model_name,
              registrationNumber: item.registration_number,
            }}
            onPress={() =>
              router.push({
                pathname: "/vehicle/[id]",
                params: {
                  id: item.id,
                  modelName: item.model_name,
                  assetCode: item.asset_code,
                  ...(item.registration_number ? { registrationNumber: item.registration_number } : {}),
                },
              })
            }
          />
        )}
        ListEmptyComponent={
          list.total === 0 ? (
            <EmptyState
              title="No EVs available right now"
              description="Every EV is either deployed elsewhere or currently booked. Check back soon."
            />
          ) : (
            <EmptyState
              title="No matching EVs"
              description="Try a different search term or filter."
            />
          )
        }
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (list.hasNextPage && !list.isFetchingNextPage) list.fetchNextPage();
        }}
        ListFooterComponent={
          list.isFetchingNextPage ? (
            <View style={{ paddingVertical: spacing.lg }}>
              <LoadingSpinner />
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chip: { height: 36, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  sortRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sortButton: { flexDirection: "row", alignItems: "center" },
});
