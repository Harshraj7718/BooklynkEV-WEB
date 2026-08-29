import { Stack } from "expo-router";
import { useTheme } from "@/theme";

export default function TripLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { color: colors.textPrimary },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="history" options={{ title: "Trip history" }} />
      <Stack.Screen name="[id]" options={{ title: "Trip details" }} />
      <Stack.Screen name="active" options={{ title: "Active trip" }} />
    </Stack>
  );
}
