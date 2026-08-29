import { SafeAreaView } from "react-native-safe-area-context";
import { VehicleBrowser } from "@/components";
import { useTheme } from "@/theme";

export default function VehicleListScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["bottom"]}>
      <VehicleBrowser />
    </SafeAreaView>
  );
}
