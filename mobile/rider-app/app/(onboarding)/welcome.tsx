import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components";
import { APP_NAME, APP_TAGLINE } from "@/constants/app";
import { useAuth } from "@/store/AuthContext";
import { useTheme } from "@/theme";

export default function WelcomeScreen() {
  const { colors, spacing, typography } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { gap: spacing.md, paddingHorizontal: spacing.xl }]}>
        <View
          style={[
            styles.mark,
            { backgroundColor: colors.surface, borderColor: colors.border, marginBottom: spacing.md },
          ]}
        >
          <View style={[styles.markDot, { backgroundColor: colors.accent }]} />
        </View>
        <Text style={[typography.display, styles.appName, { color: colors.textPrimary }]}>{APP_NAME}</Text>
        <Text style={[typography.body, { color: colors.textSecondary }]}>{APP_TAGLINE}</Text>
        {user ? (
          <Text style={[typography.body, styles.center, { color: colors.textSecondary, marginTop: spacing.md }]}>
            Hi {user.name.split(" ")[0]}, let&apos;s finish setting up your rider profile before you start earning.
          </Text>
        ) : null}
      </View>
      <View style={{ padding: spacing.xl }}>
        <Button label="Get started" onPress={() => router.push("/profile-setup")} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    textAlign: "center",
  },
  mark: {
    width: 64,
    height: 64,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  markDot: {
    width: 20,
    height: 20,
    borderRadius: 6,
  },
  appName: {
    letterSpacing: 1,
  },
});
