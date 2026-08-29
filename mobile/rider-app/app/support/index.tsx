import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, ProfileRow } from "@/components";
import { useTheme } from "@/theme";

export default function SupportScreen() {
  const { colors, spacing, typography } = useTheme();
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <View style={{ padding: spacing.lg, gap: spacing.lg }}>
        <Text style={[typography.h1, { color: colors.textPrimary }]}>Support</Text>

        <Card style={{ padding: 0 }}>
          <View style={{ paddingHorizontal: spacing.lg }}>
            <ProfileRow icon="help-circle-outline" label="FAQ" onPress={() => router.push("/support/faq")} />
            <Divider color={colors.border} />
            <ProfileRow
              icon="add-circle-outline"
              label="Create a ticket"
              onPress={() => router.push("/support/create-ticket")}
            />
            <Divider color={colors.border} />
            <ProfileRow icon="list-outline" label="Ticket history" onPress={() => router.push("/support/tickets")} />
          </View>
        </Card>

        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Support ticketing isn&apos;t connected to a backend yet — the app can&apos;t send a ticket anywhere or
          show real responses. FAQ below is real, written for how this app actually works.
        </Text>
      </View>
    </SafeAreaView>
  );
}

function Divider({ color }: { color: string }) {
  return <View style={[styles.divider, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  divider: { height: StyleSheet.hairlineWidth },
});
