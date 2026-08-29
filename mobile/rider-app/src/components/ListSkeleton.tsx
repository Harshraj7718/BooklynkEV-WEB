import { View } from "react-native";
import { Card } from "./Card";
import { Skeleton } from "./Skeleton";
import { useTheme } from "@/theme";

/** One card-shaped placeholder row, matching the general shape of JobCard/VehicleCard/TransactionCard (title, subtitle, bottom row) while real data loads. */
function ListRowSkeleton() {
  const { spacing } = useTheme();
  return (
    <Card>
      <View style={{ gap: spacing.sm }}>
        <Skeleton width="60%" height={18} />
        <Skeleton width="85%" height={14} />
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: spacing.xs }}>
          <Skeleton width={70} height={20} />
          <Skeleton width={90} height={14} />
        </View>
      </View>
    </Card>
  );
}

/**
 * Content-shaped first-load placeholder for card-list screens (Jobs,
 * Vehicles, Trip/Earnings/Payment history) — used in place of a bare
 * centered spinner so the list's eventual shape is visible immediately.
 */
export function ListSkeleton({ count = 4 }: { count?: number }) {
  const { spacing } = useTheme();
  return (
    <View style={{ padding: spacing.lg, gap: spacing.md }}>
      {Array.from({ length: count }, (_, i) => (
        <ListRowSkeleton key={i} />
      ))}
    </View>
  );
}
