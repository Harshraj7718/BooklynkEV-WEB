import type { ReactNode } from "react";
import { Modal as RNModal, Pressable, StyleSheet } from "react-native";
import { useTheme } from "@/theme";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** Generic centered dialog. For a slide-up sheet instead, use BottomSheet. */
export function Modal({ visible, onClose, children }: ModalProps) {
  const { colors, radius, spacing, shadows } = useTheme();

  return (
    <RNModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
        accessibilityLabel="Close"
      >
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.xl,
              padding: spacing.xl,
              ...shadows.lg,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          {children}
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  sheet: {
    width: "100%",
    maxWidth: 400,
  },
});
