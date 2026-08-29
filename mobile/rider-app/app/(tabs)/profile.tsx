import { useRouter } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar, Badge, Button, Card, ErrorState, Loading, ProfileRow, StatusBadge } from "@/components";
import { useLogoutFlow } from "@/hooks/useLogoutFlow";
import { useAuth } from "@/store/AuthContext";
import { useRiderProfile } from "@/store/RiderProfileContext";
import { useTheme } from "@/theme";
import { ACCOUNT_STATUS_TONE, formatStatusLabel } from "@/utils/accountStatus";

function formatAddress(profile: {
  address_line1: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string;
}): string {
  const parts = [profile.address_line1, profile.city, profile.state, profile.postal_code, profile.country].filter(
    (p): p is string => !!p && p.trim().length > 0,
  );
  return parts.length > 0 ? parts.join(", ") : "Not provided";
}

export default function ProfileScreen() {
  const { colors, spacing, typography } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const { profile, status: profileStatus, error: profileError, refresh } = useRiderProfile();
  const { confirming, loggingOut, requestLogout, cancelLogout, confirmLogout } = useLogoutFlow();

  if (!user) return null;

  // The route gate (app/_layout.tsx) only reaches this tab once
  // RiderProfileContext.status === "loaded", so these branches mostly
  // cover the pull-to-refresh case hitting an error or a slow reload.
  if (profileStatus === "loading" || profileStatus === "idle") {
    return <Loading fill label="Loading your profile…" />;
  }
  if (profileStatus === "error" || profileStatus === "missing" || !profile) {
    return <ErrorState message={profileError ?? "Couldn't load your profile."} onRetry={refresh} />;
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}
        refreshControl={
          // `refresh()` flips status to "loading", which swaps this whole
          // screen for the full-screen <Loading> above almost immediately
          // — so RefreshControl's own spinner only needs to cover the
          // instant before that swap, never a sustained in-flight state.
          <RefreshControl refreshing={false} onRefresh={refresh} tintColor={colors.accent} />
        }
      >
        <Card>
          <View style={[styles.headerRow, { gap: spacing.md }]}>
            <Avatar name={user.name} size={56} />
            <View style={styles.flex1}>
              <Text style={[typography.h2, { color: colors.textPrimary }]}>{user.name}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>{user.email}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>{user.phone}</Text>
              <View style={[styles.badgeRow, { gap: spacing.xs, marginTop: spacing.xs }]}>
                <Badge label={formatStatusLabel(user.status)} tone={ACCOUNT_STATUS_TONE[user.status]} />
                <StatusBadge status={profile.kyc_status} />
              </View>
            </View>
          </View>
        </Card>

        <Card>
          <Text style={[typography.label, { color: colors.textSecondary }]}>Address</Text>
          <Text style={[typography.body, { color: colors.textPrimary, marginTop: spacing.xs }]}>
            {formatAddress(profile)}
          </Text>
        </Card>

        <Card>
          <ProfileRow
            icon="person-outline"
            label="Edit profile"
            onPress={() => router.push("/edit-profile")}
          />
          <Divider color={colors.border} />
          <ProfileRow icon="document-text-outline" label="Documents" onPress={() => router.push("/documents")} />
          <Divider color={colors.border} />
          {/* /kyc lives under (onboarding), which is gated off once a profile
              exists (see app/_layout.tsx) — /documents is the reachable
              placeholder for KYC document status until Phase 6 wires it. */}
          <ProfileRow icon="shield-checkmark-outline" label="KYC status" onPress={() => router.push("/documents")} />
          <Divider color={colors.border} />
          <ProfileRow icon="wallet-outline" label="Payments" onPress={() => router.push("/payments")} />
          <Divider color={colors.border} />
          <ProfileRow icon="time-outline" label="Trip history" onPress={() => router.push("/trip/history")} />
        </Card>

        <Card>
          <ProfileRow icon="notifications-outline" label="Notifications" onPress={() => router.push("/notifications")} />
          <Divider color={colors.border} />
          <ProfileRow icon="help-circle-outline" label="Support" onPress={() => router.push("/support")} />
          <Divider color={colors.border} />
          <ProfileRow icon="settings-outline" label="Settings" onPress={() => router.push("/settings")} />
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
          <Card>
            <ProfileRow icon="log-out-outline" label="Log out" destructive onPress={requestLogout} />
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Divider({ color }: { color: string }) {
  return <View style={[styles.divider, { backgroundColor: color }]} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  headerRow: { flexDirection: "row", alignItems: "center" },
  badgeRow: { flexDirection: "row", flexWrap: "wrap" },
  divider: { height: StyleSheet.hairlineWidth },
  confirmRow: { flexDirection: "row" },
});
