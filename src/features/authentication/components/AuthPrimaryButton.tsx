import { ArrowRight } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { AppButton } from "@/components";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export type AuthPrimaryButtonProps = {
  label: string;
  onPress: () => void;
  showArrow?: boolean;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

export function AuthPrimaryButton({
  label,
  onPress,
  showArrow = false,
  loading = false,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
}: AuthPrimaryButtonProps) {
  const { colors } = useResolvedTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.primary,
          borderRadius: radii.large,
        },
        disabled && !loading && styles.disabled,
      ]}
    >
      <AppButton
        label={label}
        variant="primary"
        size="large"
        fullWidth
        loading={loading}
        disabled={disabled}
        onPress={onPress}
        style={{
          height: 56,
          minHeight: 56,
          paddingVertical: 0,
          borderRadius: radii.large,
          backgroundColor: colors.primary,
          borderColor: colors.primary,
          justifyContent: "center",
        }}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
      />
      {showArrow && !loading && (
        <View pointerEvents="none" aria-hidden style={styles.arrowOverlay}>
          <ArrowRight size={22} color={colors.onPrimary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    justifyContent: "center",
    width: "100%",
    height: 56,
  },
  disabled: {
    opacity: 0.48,
  },
  arrowOverlay: {
    position: "absolute",
    right: spacing[20],
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
});
