import { Stack } from "expo-router";
import { useTheme } from "@/theme";

export default function SupportLayout() {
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
      <Stack.Screen name="index" options={{ title: "Support" }} />
      <Stack.Screen name="faq" options={{ title: "FAQ" }} />
      <Stack.Screen name="create-ticket" options={{ title: "New ticket" }} />
      <Stack.Screen name="tickets" options={{ title: "Ticket history" }} />
      <Stack.Screen name="[id]" options={{ title: "Ticket" }} />
    </Stack>
  );
}
