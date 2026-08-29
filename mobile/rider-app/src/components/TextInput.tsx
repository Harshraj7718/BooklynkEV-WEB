import { forwardRef } from "react";
import { TextInput as RNTextInput, type TextInput as RNTextInputRef, type TextInputProps } from "react-native";
import { useTheme, type InputVariant } from "@/theme";

interface TextInputComponentProps extends TextInputProps {
  variant?: InputVariant;
}

/**
 * Bare styled text field — no label, no error text, no gap wrapper.
 * Use for freeform entry (search bars, comment boxes) embedded inside
 * another layout. Use `Input` instead for a labeled form field.
 */
export const TextInput = forwardRef<RNTextInputRef, TextInputComponentProps>(function TextInput(
  { variant = "default", style, ...textInputProps },
  ref,
) {
  const { colors, radius, spacing, typography, inputVariants } = useTheme();
  const v = inputVariants[variant];

  return (
    <RNTextInput
      ref={ref}
      style={[
        typography.body,
        {
          color: colors.textPrimary,
          minHeight: 44,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: v.border,
          backgroundColor: v.background,
          paddingHorizontal: spacing.md,
        },
        style,
      ]}
      placeholderTextColor={colors.textMuted}
      {...textInputProps}
    />
  );
});
