import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme";
import { THEME_PREFERENCES, useThemePreference, type ThemePreference } from "@/store/ThemePreferenceContext";

const OPTION_META: Record<ThemePreference, { label: string; description: string; icon: "phone-portrait-outline" | "sunny-outline" | "moon-outline" }> = {
  system: { label: "System", description: "Match this device's setting", icon: "phone-portrait-outline" },
  light: { label: "Light", description: "Always use the light theme", icon: "sunny-outline" },
  dark: { label: "Dark", description: "Always use the dark theme", icon: "moon-outline" },
};

export default function ThemeSettingsScreen() {
  const { colors, radius, spacing, typography } = useTheme();
  const { preference, setPreference } = useThemePreference();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <View style={{ padding: spacing.lg, gap: spacing.sm }}>
        {THEME_PREFERENCES.map((option) => {
          const meta = OPTION_META[option];
          const selected = preference === option;
          return (
            <Pressable
              key={option}
              onPress={() => setPreference(option)}
              style={({ pressed }) => [
                styles.row,
                {
                  backgroundColor: colors.surface,
                  borderColor: selected ? colors.accent : colors.border,
                  borderRadius: radius.lg,
                  padding: spacing.lg,
                  gap: spacing.md,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Ionicons name={meta.icon} size={22} color={selected ? colors.accent : colors.textSecondary} />
              <View style={styles.flex1}>
                <Text style={[typography.bodyStrong, { color: colors.textPrimary }]}>{meta.label}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>{meta.description}</Text>
              </View>
              {selected ? <Ionicons name="checkmark-circle" size={22} color={colors.accent} /> : null}
            </Pressable>
          );
        })}
      </View>
      <Text style={[typography.caption, styles.footnote, { color: colors.textMuted, paddingHorizontal: spacing.lg }]}>
        Saved on this device. On this web preview specifically it won&apos;t survive a reload (see
        src/services/secureStorage.ts) — on a real device it does.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex1: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
  footnote: { textAlign: "center" },
});
