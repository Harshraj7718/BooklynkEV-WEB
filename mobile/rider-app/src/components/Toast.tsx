import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, StyleSheet, Text } from "react-native";
import { useTheme } from "@/theme";
import { haptics } from "@/utils/haptics";

type ToastTone = "default" | "success" | "danger";

interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}

interface ToastContextValue {
  show: (text: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const AUTO_DISMISS_MS = 3000;

/** Wrap the app root once (see app/_layout.tsx) — screens call useToast() anywhere below it. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [opacity] = useState(() => new Animated.Value(0));
  const nextId = useRef(0);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback(
    (text: string, tone: ToastTone = "default") => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
      const id = nextId.current++;
      setToast({ id, text, tone });
      AccessibilityInfo.announceForAccessibility(text);
      if (tone === "success") haptics.success();
      if (tone === "danger") haptics.error();
      opacity.setValue(0);
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      dismissTimer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => {
          setToast((current) => (current?.id === id ? null : current));
        });
      }, AUTO_DISMISS_MS);
    },
    [opacity],
  );

  useEffect(() => {
    return () => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      {toast ? <ToastBanner message={toast} opacity={opacity} /> : null}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}

function ToastBanner({ message, opacity }: { message: ToastMessage; opacity: Animated.Value }) {
  const { colors, radius, spacing, shadows, typography } = useTheme();
  const toneColor =
    message.tone === "success" ? colors.success : message.tone === "danger" ? colors.danger : colors.textPrimary;

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        {
          opacity,
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.border,
          borderRadius: radius.md,
          paddingVertical: spacing.md,
          paddingHorizontal: spacing.lg,
          ...shadows.md,
        },
      ]}
    >
      <Text style={[typography.bodyStrong, { color: toneColor }]}>{message.text}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 32,
    borderWidth: 1,
  },
});
