import type { SemanticColors } from "./colors";

export type ButtonVariant = "primary" | "secondary" | "outline" | "danger" | "ghost";

export function buttonVariants(c: SemanticColors) {
  return {
    primary: { background: c.accent, border: "transparent", label: c.textOnAccent },
    secondary: { background: c.surfaceElevated, border: c.border, label: c.textPrimary },
    outline: { background: "transparent", border: c.accent, label: c.accent },
    danger: { background: c.danger, border: "transparent", label: "#FFFFFF" },
    ghost: { background: "transparent", border: "transparent", label: c.textPrimary },
  } satisfies Record<ButtonVariant, { background: string; border: string; label: string }>;
}

export type InputVariant = "default" | "filled";

export function inputVariants(c: SemanticColors) {
  return {
    default: { background: c.surface, border: c.border },
    filled: { background: c.surfaceElevated, border: "transparent" },
  } satisfies Record<InputVariant, { background: string; border: string }>;
}
