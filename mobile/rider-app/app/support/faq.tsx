import { ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "@/components";
import { useTheme } from "@/theme";

/**
 * Real, app-authored help content — every answer describes actual,
 * verified behavior of this app (not backend capabilities that don't
 * exist, and not invented support-team policy). No backend FAQ
 * endpoint exists, so this list lives in the app itself.
 */
const FAQS: { question: string; answer: string }[] = [
  {
    question: "Why can't I add a profile photo?",
    answer: "The backend doesn't support storing a rider photo yet. Your initials are shown instead until that's added.",
  },
  {
    question: "Why do I need to book an EV before I can accept a job?",
    answer: "Accepting or completing a job requires an active EV booking — the backend checks this and will tell you if you don't have one.",
  },
  {
    question: "What happens when I accept a job?",
    answer: "There's no separate \"start\" step — accepting a job begins it immediately. It stays your active job until you complete it.",
  },
  {
    question: "Why is my location only shown on the Active Trip screen?",
    answer: "Location is read from your device only while that screen is open, and only shown to you there — there's no backend endpoint yet to share it with dispatch.",
  },
  {
    question: "When do I get paid for a completed job?",
    answer: "Payouts happen immediately when you complete a job — you'll see it right away in Earnings and Payments.",
  },
  {
    question: "Why can't I pay for anything with a card in this app?",
    answer: "No payment gateway is integrated yet, so this app never asks for or stores card, CVV, or bank details.",
  },
  {
    question: "How do I fix a rejected KYC document?",
    answer: "Open Documents from your Profile — a rejected document shows a Re-upload button so you can submit a clearer copy.",
  },
  {
    question: "Why can't I submit a support ticket right now?",
    answer: "Support ticketing isn't connected to a backend yet. The form is ready, but there's nowhere for it to be sent — see Create a ticket for details.",
  },
];

export default function FaqScreen() {
  const { colors, spacing, typography } = useTheme();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}>
        {FAQS.map((item) => (
          <Card key={item.question}>
            <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>{item.question}</Text>
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
              {item.answer}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
