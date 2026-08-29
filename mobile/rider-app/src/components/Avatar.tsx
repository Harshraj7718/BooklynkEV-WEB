import { Image, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme";

interface AvatarProps {
  name: string;
  uri?: string;
  size?: number;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function Avatar({ name, uri, size = 44 }: AvatarProps) {
  const { colors, typography } = useTheme();
  const dimension = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return <Image source={{ uri }} style={dimension} accessibilityLabel={name} />;
  }

  return (
    <View
      style={[
        styles.fallback,
        dimension,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
      ]}
      accessibilityLabel={name}
    >
      <Text style={[typography.bodyStrong, { color: colors.textPrimary, fontSize: size * 0.4 }]}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
