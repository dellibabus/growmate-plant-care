import { useState, type ReactNode } from "react";
import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from "react-native";
import type { ButtonVariant, ComponentSize, TextColor } from "@/components/types";
import { useResolvedTheme } from "@/theme/theme-provider";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { controlSizes } from "./tokens";

const variants = {
  primary: { fill: "primary", border: "primary", label: "onPrimary" },
  secondary: { fill: "surface", border: "border", label: "textPrimary" },
  outline: { fill: null, border: "borderStrong", label: "primary" },
  ghost: { fill: null, border: null, label: "primary" },
} as const satisfies Record<ButtonVariant, { fill: TextColor | null; border: TextColor | null; label: TextColor }>;

export type ButtonControlProps = Omit<PressableProps, "children" | "style"> & {
  variant?: ButtonVariant;
  size?: ComponentSize;
  fullWidth?: boolean;
  loading?: boolean;
  // NativeWind consumes cssInterop on the first JSX element that receives it.
  useNativePressableStyle?: boolean;
  style?: StyleProp<ViewStyle>;
};

type ButtonSurfaceProps = ButtonControlProps & {
  iconOnly?: boolean;
  renderContent: (tone: TextColor, color: string, iconSize: number) => ReactNode;
};

export function ButtonSurface({
  variant = "primary", size = "medium", disabled, loading = false, fullWidth, iconOnly,
  style, accessibilityState, renderContent, onFocus, onBlur, useNativePressableStyle, ...props
}: ButtonSurfaceProps) {
  const { colors } = useResolvedTheme();
  const [focused, setFocused] = useState(false);
  const { minHeight, padding, icon } = controlSizes[size];
  const { fill, border, label } = variants[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      {...props}
      cssInterop={useNativePressableStyle ? false : props.cssInterop}
      accessibilityRole="button"
      aria-disabled={!!inactive}
      aria-busy={loading}
      accessibilityState={{ ...accessibilityState, disabled: !!inactive, busy: loading }}
      disabled={inactive}
      onFocus={(event) => { setFocused(true); onFocus?.(event); }}
      onBlur={(event) => { setFocused(false); onBlur?.(event); }}
      style={({ pressed }) => [
        styles.surface,
        {
          minHeight,
          minWidth: minHeight,
          alignSelf: "flex-start",
          width: fullWidth ? "100%" : undefined,
          paddingHorizontal: iconOnly ? spacing[8] : padding,
          backgroundColor: fill ? colors[fill] : "transparent",
          borderColor: border ? colors[border] : "transparent",
        },
        focused && !inactive && [styles.focus, { outlineColor: colors.primary }],
        style,
        disabled && !loading ? styles.disabled : pressed && styles.pressed,
      ]}
    >
      {renderContent(label, colors[label], icon)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  surface: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[8],
    maxWidth: "100%",
    borderRadius: radii.medium,
    borderWidth: 1,
    paddingVertical: spacing[8],
  },
  disabled: { opacity: 0.48 },
  pressed: { opacity: 0.9 },
  focus: { outlineStyle: "solid", outlineWidth: 2, outlineOffset: 2 },
});
