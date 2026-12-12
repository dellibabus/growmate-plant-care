import { ActivityIndicator, StyleSheet } from "react-native";
import type { AppIcon } from "@/components/types";
import { AppText } from "./AppText";
import { ButtonSurface, type ButtonControlProps } from "./internal/ButtonSurface";

export type AppButtonProps = ButtonControlProps & {
  label: string;
  leadingIcon?: AppIcon;
  trailingIcon?: AppIcon;
};

export function AppButton({ label, leadingIcon: LeadingIcon, trailingIcon: TrailingIcon, loading, ...props }: AppButtonProps) {
  return (
    <ButtonSurface
      accessibilityLabel={label}
      {...props}
      loading={loading}
      renderContent={(tone, color, size) => (
        <>
          {loading ? (
            <ActivityIndicator size="small" color={color} aria-hidden />
          ) : LeadingIcon && <LeadingIcon size={size} color={color} aria-hidden />}
          <AppText variant="button" color={tone} align="center" style={styles.label}>{label}</AppText>
          {TrailingIcon && <TrailingIcon size={size} color={color} aria-hidden />}
        </>
      )}
    />
  );
}

const styles = StyleSheet.create({ label: { flexShrink: 1 } });
