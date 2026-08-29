import { useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EmptyState, Loading } from "@/components";
import { listSupportTickets } from "@/services/supportTickets";
import { useTheme } from "@/theme";
import type { SupportTicket } from "@/types/support";

export default function TicketHistoryScreen() {
  const { colors, spacing } = useTheme();
  const [tickets, setTickets] = useState<SupportTicket[] | null>(null);

  useEffect(() => {
    // Always resolves to [] today — see src/services/supportTickets.ts.
    // No backend exists to have ever created a real ticket.
    listSupportTickets().then(setTickets);
  }, []);

  if (tickets === null) {
    return <Loading fill label="Loading…" />;
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <FlatList
        data={tickets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg, flexGrow: 1 }}
        renderItem={() => null}
        ListEmptyComponent={
          <View style={styles.centerFill}>
            <EmptyState
              title="No tickets yet"
              description="Support ticketing isn't connected to a backend yet, so nothing you submit is saved anywhere — there's nothing to show here until it is."
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centerFill: { flex: 1, justifyContent: "center" },
});
