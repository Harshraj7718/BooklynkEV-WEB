import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "@/components";
import { useTheme } from "@/theme";

/**
 * No i18n system exists anywhere in this app — every screen's text is
 * hardcoded English JSX, not pulled from a translation table. This
 * list is the structure a future localization pass would fill in
 * (language code, display name, availability), not a working switcher
 * — selecting a "Planned" language here would do nothing, so none of
 * them are selectable. Only English is real.
 */
const LANGUAGES: { code: string; label: string; available: boolean }[] = [
  { code: "en-IN", label: "English (India)", available: true },
  { code: "hi-IN", label: "हिन्दी (Hindi)", available: false },
  { code: "kn-IN", label: "ಕನ್ನಡ (Kannada)", available: false },
];

export default function LanguageSettingsScreen() {
  const { colors, radius, spacing, typography } = useTheme();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={["bottom"]}>
      <View style={{ padding: spacing.lg, gap: spacing.lg }}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          This app is only available in English right now. The list below is the structure a future translation
          pass would fill in — nothing here is faked as working.
        </Text>

        <Card style={{ padding: 0 }}>
          {LANGUAGES.map((lang, i) => (
            <View key={lang.code}>
              {i > 0 ? <View style={[styles.divider, { backgroundColor: colors.border }]} /> : null}
              <View style={[styles.row, { padding: spacing.lg, gap: spacing.md }]}>
                <Text style={[typography.body, { color: lang.available ? colors.textPrimary : colors.textMuted, flex: 1 }]}>
                  {lang.label}
                </Text>
                {lang.available ? (
                  <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
                ) : (
                  <Text
                    style={[
                      typography.caption,
                      {
                        color: colors.textMuted,
                        borderColor: colors.border,
                        borderWidth: 1,
                        borderRadius: radius.full,
                        paddingHorizontal: spacing.sm,
                        paddingVertical: 2,
                      },
                    ]}
                  >
                    Planned
                  </Text>
                )}
              </View>
            </View>
          ))}
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: "row", alignItems: "center" },
  divider: { height: StyleSheet.hairlineWidth },
});
