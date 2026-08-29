import { useEffect, useState, type ReactNode } from "react";
import { Animated, Modal, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme";

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Slide-up sheet built on RN's own Modal + Animated — no gesture-based
 * drag-to-dismiss (that needs react-native-reanimated, not installed;
 * see Phase 1 notes on trimming unused deps). Backdrop tap and a close
 * affordance both dismiss it, which covers Phase 3's needs.
 */
export function BottomSheet({ visible, onClose, children }: BottomSheetProps) {
  const { colors, radius, spacing, shadows } = useTheme();
  const [translateY] = useState(() => new Animated.Value(400));
  const [backdropOpacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      ]).start();
    } else {
      translateY.setValue(400);
      backdropOpacity.setValue(0);
    }
  }, [visible, translateY, backdropOpacity]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.backdrop, { backgroundColor: colors.overlay, opacity: backdropOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.surface,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            transform: [{ translateY }],
            ...shadows.lg,
          },
        ]}
      >
        <SafeAreaView edges={["bottom"]}>
          <View style={[styles.handleRow, { paddingTop: spacing.sm }]}>
            <View style={[styles.handle, { backgroundColor: colors.borderStrong, borderRadius: radius.full }]} />
          </View>
          <View style={{ padding: spacing.lg }}>{children}</View>
        </SafeAreaView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  handleRow: {
    alignItems: "center",
  },
  handle: {
    width: 40,
    height: 4,
  },
});
