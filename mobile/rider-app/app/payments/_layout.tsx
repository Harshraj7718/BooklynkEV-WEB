import { Stack } from "expo-router";
import { useTheme } from "@/theme";

export default function PaymentsLayout() {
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
      <Stack.Screen name="index" options={{ title: "Payments" }} />
      <Stack.Screen name="[id]" options={{ title: "Payment details" }} />
    </Stack>
  );
}
