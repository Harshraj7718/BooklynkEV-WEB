import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme";

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "What this covers",
    body:
      "This describes what the Booklynk EV rider app actually does with your data today, based on what's built into the app — not a general legal policy for the company.",
  },
  {
    title: "Account information",
    body:
      "Your name, email, phone number, and address are stored by Booklynk EV to run your rider account, verify your identity, and process bookings and payouts.",
  },
  {
    title: "KYC documents",
    body:
      "Documents you submit for identity verification (driving license, identity document) are sent to Booklynk EV for review. This app doesn't keep a copy of the image once it's submitted — only the review status is kept.",
  },
  {
    title: "Location",
    body:
      "This app only reads your device's location when you explicitly ask it to, on the Active Trip screen, and only while that screen is open in the foreground. It's shown to you on your own device and isn't sent to or shared with anyone else — there's currently no backend endpoint that receives it.",
  },
  {
    title: "Notifications",
    body:
      "If you enable notifications, this app can request a device push token from Expo's push service. There's no backend yet that sends you anything with it — see Settings for how notifications are configured.",
  },
  {
    title: "What we don't collect",
    body:
      "This app never asks for or stores your card number, CVV, or bank account/passwords — there's no payment gateway integrated yet, so there's nowhere for that information to go.",
  },
];

export default function PrivacyScreen() {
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
