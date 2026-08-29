import { ActivityIndicator, type ActivityIndicatorProps } from "react-native";
import { useTheme } from "@/theme";

interface LoadingSpinnerProps extends Omit<ActivityIndicatorProps, "color"> {
  color?: string;
}

/** Bare spinner primitive — `Loading` wraps this with a full-screen/labeled layout. */
export function LoadingSpinner({ color, size = "large", ...props }: LoadingSpinnerProps) {
  const { colors } = useTheme();
  return <ActivityIndicator color={color ?? colors.accent} size={size} {...props} />;
}
