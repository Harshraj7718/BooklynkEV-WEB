import { Ionicons } from "@expo/vector-icons";
import { Pressable, type PressableProps } from "react-native";
import { useTheme } from "@/theme";

type IconName = keyof typeof Ionicons.glyphMap;

interface IconButtonProps extends Omit<PressableProps, "style"> {
  icon: IconName;
  size?: number;
  variant?: "default" | "filled";
  accessibilityLabel: string;
}

export function IconButton({ icon, size = 22, variant = "default", disabled, ...pressableProps }: IconButtonProps) {
  const { colors, radius } = useTheme();
  const dimension = size + 20;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        {
          width: dimension,
          height: dimension,
          borderRadius: radius.full,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: variant === "filled" ? colors.surfaceElevated : "transparent",
          opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
        },
      ]}
      {...pressableProps}
    >
      <Ionicons name={icon} size={size} color={colors.textPrimary} />
    </Pressable>
  );
}
