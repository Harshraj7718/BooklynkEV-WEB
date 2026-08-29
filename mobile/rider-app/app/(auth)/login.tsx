import { Link } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ApiError } from "@/api/errors";
import { Button, Input } from "@/components";
import { APP_NAME, APP_TAGLINE } from "@/constants/app";
import { useAuth } from "@/store/AuthContext";
import { useTheme } from "@/theme";

export default function LoginScreen() {
  const { colors, spacing, typography } = useTheme();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      // On success, Stack.Protected (app/_layout.tsx) reacts to the
      // status change and swaps the visible stack — no manual navigation.
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView contentContainerStyle={[styles.scroll, { padding: spacing.xl, gap: spacing.lg }]}>
          <View style={[styles.brand, { gap: spacing.xs }]}>
            <Text style={[typography.label, { color: colors.accent }]}>{APP_NAME}</Text>
            <Text style={[typography.h1, { color: colors.textPrimary }]}>Log in</Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>{APP_TAGLINE}</Text>
          </View>

          <View style={{ gap: spacing.md }}>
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
              label="Password"
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={!submitting}
            />
          </View>

          {error ? <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text> : null}

          <Link href="/forgot-password" style={[typography.caption, { color: colors.accent, alignSelf: "flex-end" }]}>
            Forgot password?
          </Link>

          <Button label="Log in" onPress={handleSubmit} loading={submitting} disabled={!email || !password} />

          <View style={[styles.footerRow, { gap: spacing.xs }]}>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Don&apos;t have an account?</Text>
            <Link href="/register" style={[typography.caption, { color: colors.accent }]}>
              Register
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: "center" },
  brand: { marginBottom: 8 },
  footerRow: { flexDirection: "row", justifyContent: "center" },
});
