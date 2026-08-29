import { Stack } from "expo-router";
import { useTheme } from "@/theme";

export default function VehicleLayout() {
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
      <Stack.Screen name="index" options={{ title: "Find an EV" }} />
      <Stack.Screen name="[id]" options={{ title: "Vehicle details" }} />
      <Stack.Screen name="booking" options={{ title: "Booking" }} />
      <Stack.Screen name="current" options={{ title: "My EV" }} />
    </Stack>
  );
}
