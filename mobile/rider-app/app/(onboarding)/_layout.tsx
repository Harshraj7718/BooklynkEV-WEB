import { Stack } from "expo-router";
import { useTheme } from "@/theme";

export default function OnboardingLayout() {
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
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      {/* Named "profile-setup", not "profile" — group segments don't
          appear in the URL, so this would otherwise collide with
          (tabs)/profile.tsx (both would resolve to "/profile"). */}
      <Stack.Screen name="profile-setup" options={{ title: "Your profile" }} />
    </Stack>
  );
}
