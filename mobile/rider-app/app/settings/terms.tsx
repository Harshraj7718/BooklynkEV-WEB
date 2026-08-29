import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme";

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "Using this app",
    body:
      "This app is how you, as a Booklynk EV rider, find and book EVs, accept and complete delivery/ride jobs, and track your earnings and payouts.",
  },
  {
    title: "Your account",
    body:
      "You're responsible for keeping your login credentials to yourself and for the accuracy of the profile and KYC information you submit.",
  },
  {
    title: "Bookings and jobs",
    body:
      "Booking an EV or accepting a job through this app reflects a real commitment recorded by Booklynk EV's systems — see the confirmation shown at each step for the exact terms of that action.",
  },
  {
    title: "Payments",
    body:
      "Earnings are paid out through Booklynk EV directly. This app doesn't process card or bank payments itself — no third-party payment gateway is connected yet.",
  },
  {
    title: "Changes",
    body: "These terms may be updated as the app and the service it connects to evolve.",
  },
];

export default function TermsScreen() {
  const { colors, spacing, typography } = useTheme();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        {SECTIONS.map((section) => (
          <View key={section.title} style={{ gap: spacing.xs }}>
            <Text style={[typography.h3, { color: colors.textPrimary }]}>{section.title}</Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>{section.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
