import { View, type ViewProps } from "react-native";
import { useTheme, type ShadowToken } from "@/theme";

interface CardProps extends ViewProps {
  elevation?: ShadowToken;
}

export function Card({ style, elevation = "sm", ...viewProps }: CardProps) {
  const { colors, radius, spacing, shadows } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.lg,
          ...shadows[elevation],
        },
        style,
      ]}
      {...viewProps}
    />
  );
}
