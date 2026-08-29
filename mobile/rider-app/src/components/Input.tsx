import { forwardRef, useState } from "react";
import { StyleSheet, Text, TextInput as RNTextInput, View, type TextInputProps } from "react-native";
import { useTheme, type InputVariant } from "@/theme";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  variant?: InputVariant;
}

export const Input = forwardRef<RNTextInput, InputProps>(function Input(
  { label, error, variant = "default", onFocus, onBlur, ...textInputProps },
  ref,
) {
  const { colors, radius, spacing, typography, inputVariants } = useTheme();
  const [focused, setFocused] = useState(false);
  const v = inputVariants[variant];

  return (
    <View style={styles.container}>
      {label ? <Text style={[typography.label, { color: colors.textSecondary }]}>{label}</Text> : null}
      <RNTextInput
        ref={ref}
        style={[
          typography.body,
          {
            color: colors.textPrimary,
            minHeight: 48,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: error ? colors.danger : focused ? colors.accent : v.border,
            backgroundColor: v.background,
            paddingHorizontal: spacing.md,
          },
        ]}
        placeholderTextColor={colors.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        accessibilityLabel={label ?? textInputProps.placeholder}
        {...textInputProps}
      />
      {error ? <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    gap: 4,
  },
});
