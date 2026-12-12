import { useId, useState, type ComponentRef, type Ref } from "react";
import Eye from "lucide-react-native/icons/eye";
import EyeOff from "lucide-react-native/icons/eye-off";
import { Platform, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import type { AppIcon } from "@/components/types";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";
import { AppIconButton, type AppIconButtonProps } from "./AppIconButton";
import { AppText } from "./AppText";

export type InputAction = Pick<AppIconButtonProps, "icon" | "accessibilityLabel" | "onPress">;

export type AppInputProps = TextInputProps & {
  ref?: Ref<ComponentRef<typeof TextInput>>;
  label?: string;
  message?: string;
  error?: string;
  disabled?: boolean;
  leadingIcon?: AppIcon;
  trailingIcon?: AppIcon;
  trailingAction?: InputAction;
  containerStyle?: StyleProp<ViewStyle>;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
  "aria-describedby"?: string;
};

export function AppInput({
  ref, label, message, error, disabled = false, editable = true, leadingIcon: LeadingIcon,
  trailingIcon: TrailingIcon, trailingAction, containerStyle, secureTextEntry, multiline,
  showPasswordLabel = "Show password", hidePasswordLabel = "Hide password", style, placeholder,
  accessibilityLabel, accessibilityHint, onFocus, onBlur, "aria-describedby": describedBy, ...props
}: AppInputProps) {
  const { colors, typography } = useResolvedTheme();
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const descriptionId = useId();
  const description = error || message;
  const inactive = disabled || !editable;
  const webAccessibility = Platform.OS === "web" ? {
    "aria-describedby": [describedBy, description && descriptionId].filter(Boolean).join(" ") || undefined,
    "aria-invalid": !!error,
  } : undefined;
  const hint = Platform.OS === "web" ? accessibilityHint : [accessibilityHint, description].filter(Boolean).join(" ") || undefined;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <AppText variant="label">{label}</AppText>}
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.errorText : focused && !inactive ? colors.primary : colors.borderStrong,
          },
          inactive && styles.inactive,
        ]}
      >
        {LeadingIcon && <LeadingIcon size={spacing[20]} color={colors.textSecondary} aria-hidden />}
        <TextInput
          {...props}
          ref={ref}
          placeholder={placeholder}
          editable={!inactive}
          accessibilityLabel={accessibilityLabel ?? label ?? placeholder}
          {...webAccessibility}
          accessibilityHint={hint}
          accessibilityState={{ ...props.accessibilityState, disabled: inactive }}
          placeholderTextColor={props.placeholderTextColor ?? colors.textSecondary}
          selectionColor={props.selectionColor ?? colors.primaryLight}
          secureTextEntry={!!secureTextEntry && !passwordVisible}
          multiline={!secureTextEntry && multiline}
          onFocus={(event) => { setFocused(true); onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          style={[typography.bodyMedium, styles.input, { color: colors.textPrimary }, style]}
        />
        {TrailingIcon && <TrailingIcon size={spacing[20]} color={colors.textSecondary} aria-hidden />}
        {trailingAction && <AppIconButton {...trailingAction} disabled={inactive} size="small" />}
        {secureTextEntry && (
          <AppIconButton
            icon={passwordVisible ? EyeOff : Eye}
            accessibilityLabel={passwordVisible ? hidePasswordLabel : showPasswordLabel}
            onPress={() => setPasswordVisible((visible) => !visible)}
            disabled={inactive}
            size="small"
          />
        )}
      </View>
      {description && (
        <AppText nativeID={descriptionId} variant="bodySmall" color={error ? "errorText" : "textSecondary"}
          accessibilityRole={error ? "alert" : undefined}>
          {description}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing[8] },
  field: {
    flexDirection: "row", alignItems: "center", gap: spacing[8],
    borderWidth: 1, borderRadius: radii.medium, paddingHorizontal: spacing[12],
  },
  input: { flex: 1, minWidth: 0, minHeight: layout.minTouchTarget, paddingVertical: spacing[8] },
  inactive: { opacity: 0.55 },
});
