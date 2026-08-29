import { useEffect, useState } from "react";
import { Animated, type DimensionValue } from "react-native";
import { useTheme } from "@/theme";

interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
}

export function Skeleton({ width = "100%", height = 16, radius: cornerRadius }: SkeletonProps) {
  const { colors, radius } = useTheme();
  const [opacity] = useState(() => new Animated.Value(0.5));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 600, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={{
        width,
        height,
        borderRadius: cornerRadius ?? radius.sm,
        backgroundColor: colors.shimmer,
        opacity,
      }}
    />
  );
}
