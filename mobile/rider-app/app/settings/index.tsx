import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, ProfileRow } from "@/components";
import { useLogoutFlow } from "@/hooks/useLogoutFlow";
import { useThemePreference } from "@/store/ThemePreferenceContext";
import { useTheme } from "@/theme";

const THEME_LABELS: Record<string, string> = { system: "System", light: "Light", dark: "Dark" };

function Divider() {
  const { colors } = useTheme();
  return <View style={[styles.divider, { backgroundColor: colors.border }]} />;
}

export default function SettingsScreen() {
  const { colors, spacing, typography } = useTheme();
  const router = useRouter();
  const { preference } = useThemePreference();
  const { confirming, loggingOut, requestLogout, cancelLogout, confirmLogout } = useLogoutFlow();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Card style={{ padding: 0 }}>
          <View style={{ paddingHorizontal: spacing.lg }}>
            <ProfileRow icon="notifications-outline" label="Notifications" onPress={() => router.push("/notifications")} />
            <Divider />
            <ProfileRow icon="language-outline" label="Language" value="English (India)" onPress={() => router.push("/settings/language")} />
            <Divider />
            <ProfileRow
              icon="color-palette-outline"
              label="Theme"
              value={THEME_LABELS[preference]}
              onPress={() => router.push("/settings/theme")}
            />
          </View>
        </Card>

        <Card style={{ padding: 0 }}>
          <View style={{ paddingHorizontal: spacing.lg }}>
            <ProfileRow icon="lock-closed-outline" label="Privacy" onPress={() => router.push("/settings/privacy")} />
            <Divider />
            <ProfileRow icon="document-text-outline" label="Terms" onPress={() => router.push("/settings/terms")} />
          </View>
        </Card>

        {confirming ? (
          <Card>
            <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>Log out?</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>
              You&apos;ll need to log in again to keep using the app.
            </Text>
            <View style={[styles.confirmRow, { gap: spacing.md, marginTop: spacing.md }]}>
              <View style={styles.flex1}>
                <Button label="Cancel" variant="secondary" onPress={cancelLogout} disabled={loggingOut} />
              </View>
              <View style={styles.flex1}>
                <Button label="Log out" variant="danger" onPress={confirmLogout} loading={loggingOut} />
              </View>
            </View>
          </Card>
        ) : (
          <Card style={{ padding: 0 }}>
            <View style={{ paddingHorizontal: spacing.lg }}>
              <ProfileRow icon="log-out-outline" label="Log out" destructive onPress={requestLogout} />
            </View>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  divider: { height: StyleSheet.hairlineWidth },
  confirmRow: { flexDirection: "row" },
});
