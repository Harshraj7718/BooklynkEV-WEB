import { Link } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ApiError } from "@/api/errors";
import { Button, Input } from "@/components";
import { useAuth } from "@/store/AuthContext";
import { useTheme } from "@/theme";

export default function RegisterScreen() {
  const { colors, spacing, typography } = useTheme();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = !!name && !!email && !!phone && !!password;

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      // No `role` field — the backend always creates a RIDER account for
      // public registration; there's nothing to select here by design.
      await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.xl, gap: spacing.md }]}>
        <Text style={[typography.body, { color: colors.textSecondary, marginBottom: 8 }]}>
          Create your rider account to start earning with Booklynk EV.
        </Text>

        <Input label="Full name" placeholder="Your name" value={name} onChangeText={setName} editable={!submitting} />
        <Input
          label="Email"
          placeholder="you@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          editable={!submitting}
        />
        <Input
          label="Phone"
          placeholder="+91 98765 43210"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          editable={!submitting}
        />
        <Input
          label="Password"
          placeholder="••••••••"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          editable={!submitting}
        />

        {error ? <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text> : null}

        <View style={{ marginTop: spacing.sm }}>
          <Button label="Create account" onPress={handleSubmit} loading={submitting} disabled={!canSubmit} />
        </View>

        <View style={[styles.footerRow, { gap: spacing.xs, marginTop: spacing.md }]}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>Already have an account?</Text>
          <Link href="/login" style={[typography.caption, { color: colors.accent }]}>
            Log in
          </Link>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { flexGrow: 1 },
  footerRow: { flexDirection: "row", justifyContent: "center" },
});
