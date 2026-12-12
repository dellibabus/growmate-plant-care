import { Check, Circle } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/components";
import { evaluatePasswordStrength } from "@/features/authentication/validation";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type PasswordStrengthMeterProps = {
  password: string;
};

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { colors } = useResolvedTheme();
  const strength = evaluatePasswordStrength(password);

  const barColor =
    strength.score <= 1
      ? colors.errorText
      : strength.score === 2
        ? colors.warning
        : strength.score === 3
          ? colors.primaryLight
          : colors.success;

  const requirements = [
    { label: "At least 8 characters", met: strength.hasMinLength },
    { label: "Uppercase & lowercase letters", met: strength.hasMixedCase },
    { label: "At least one number or symbol", met: strength.hasNumberOrSymbol },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <AppText variant="caption" color="textSecondary">
          Password strength
        </AppText>
        <AppText
          variant="caption"
          weight={600}
          color={strength.score >= 3 ? "successText" : strength.score === 2 ? "warningText" : "textSecondary"}
        >
          {strength.label}
        </AppText>
      </View>

      <View style={styles.bars} accessibilityRole="progressbar" accessibilityLabel={`Password strength: ${strength.label}`}>
        {[1, 2, 3, 4].map((segment) => (
          <View
            key={segment}
            style={[
              styles.barSegment,
              {
                backgroundColor:
                  strength.score >= segment ? barColor : colors.border,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.requirements}>
        {requirements.map((item) => (
          <View key={item.label} style={styles.requirementRow}>
            {item.met ? (
              <Check size={14} color={colors.successText} aria-hidden />
            ) : (
              <Circle size={14} color={colors.textSecondary} aria-hidden />
            )}
            <AppText
              variant="caption"
              color={item.met ? "successText" : "textSecondary"}
            >
              {item.label}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[8],
    paddingTop: spacing[4],
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bars: {
    flexDirection: "row",
    gap: spacing[4],
  },
  barSegment: {
    flex: 1,
    height: 6,
    borderRadius: radii.pill,
  },
  requirements: {
    gap: spacing[4],
    paddingTop: spacing[4],
  },
  requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[8],
  },
});
