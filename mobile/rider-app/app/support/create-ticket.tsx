import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Input } from "@/components";
import { createSupportTicket, SupportBackendNotConfiguredError } from "@/services/supportTickets";
import { useTheme } from "@/theme";
import { SUPPORT_TICKET_CATEGORIES, type SupportTicketCategory } from "@/types/support";

const CATEGORY_LABELS: Record<SupportTicketCategory, string> = {
  ACCOUNT: "Account",
  BOOKING: "Booking",
  PAYMENT: "Payment",
  TECHNICAL: "Technical",
  OTHER: "Other",
};

export default function CreateTicketScreen() {
  const { colors, radius, spacing, typography } = useTheme();

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<SupportTicketCategory>("ACCOUNT");
  const [subjectError, setSubjectError] = useState<string | null>(null);
  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function validate(): boolean {
    let valid = true;
    if (subject.trim().length < 3) {
      setSubjectError("Enter a subject of at least 3 characters.");
      valid = false;
    } else {
      setSubjectError(null);
    }
    if (description.trim().length < 10) {
      setDescriptionError("Describe your issue in at least 10 characters.");
      valid = false;
    } else {
      setDescriptionError(null);
    }
    return valid;
  }

  async function handleSubmit() {
    setSubmitError(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      // Always rejects today — see src/services/supportTickets.ts. This
      // is never assumed to have succeeded; there is no fake "ticket
      // created" confirmation anywhere in this screen.
      await createSupportTicket({ subject: subject.trim(), description: description.trim(), category });
    } catch (err) {
      setSubmitError(
        err instanceof SupportBackendNotConfiguredError
          ? "Support ticketing isn't connected to a backend yet — this couldn't be submitted. Please try again once it's available."
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }} keyboardShouldPersistTaps="handled">
          <Card>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              There&apos;s no backend for support tickets yet, so submitting here won&apos;t reach anyone — this
              form is ready for when it does. Attachments aren&apos;t supported yet either, for the same reason.
            </Text>
          </Card>

          <View>
            <Text style={[typography.label, { color: colors.textSecondary, marginBottom: spacing.sm }]}>
              Category
            </Text>
            <View style={[styles.chipRow, { gap: spacing.sm }]}>
              {SUPPORT_TICKET_CATEGORIES.map((c) => {
                const active = category === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCategory(c)}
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
                      {CATEGORY_LABELS[c]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Input
            label="Subject"
            placeholder="What's this about?"
            value={subject}
            onChangeText={setSubject}
            error={subjectError ?? undefined}
          />

          <Input
            label="Description"
            placeholder="Describe the issue in detail"
            value={description}
            onChangeText={setDescription}
            error={descriptionError ?? undefined}
            multiline
            numberOfLines={6}
            style={styles.multiline}
          />

          {submitError ? <Text style={[typography.caption, { color: colors.danger }]}>{submitError}</Text> : null}

          <Button label="Submit" onPress={handleSubmit} loading={submitting} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chipRow: { flexDirection: "row", flexWrap: "wrap" },
  chip: { height: 36, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  multiline: { minHeight: 120, paddingTop: 12, textAlignVertical: "top" },
});
