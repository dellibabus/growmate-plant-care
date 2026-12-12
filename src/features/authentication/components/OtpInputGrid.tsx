import { useRef, useState, type ComponentRef } from "react";
import {
  Platform,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { AppText } from "@/components";
import { OTP_LENGTH } from "@/features/authentication/validation";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type OtpInputGridProps = {
  value: string;
  onChange: (nextOtp: string) => void;
  error?: string;
  disabled?: boolean;
};

export function OtpInputGrid({
  value,
  onChange,
  error,
  disabled = false,
}: OtpInputGridProps) {
  const { colors, typography } = useResolvedTheme();
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const inputRefs = useRef<Array<ComponentRef<typeof TextInput> | null>>([]);

  const digits = Array.from({ length: OTP_LENGTH }, (_, idx) => value[idx] ?? "");

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
  };

  const handleChangeText = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");

    // Handle paste of full or multi-digit OTP.
    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, OTP_LENGTH);
      onChange(pasted);
      focusBox(Math.min(pasted.length, OTP_LENGTH - 1));
      return;
    }

    const nextDigits = [...digits];
    nextDigits[index] = cleaned;
    const nextValue = nextDigits.join("").slice(0, OTP_LENGTH);
    onChange(nextValue);

    if (cleaned.length === 1 && index < OTP_LENGTH - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyPress = (
    index: number,
    event: Parameters<NonNullable<TextInputProps["onKeyPress"]>>[0],
  ) => {
    if (event.nativeEvent.key === "Backspace") {
      if (!digits[index] && index > 0) {
        const nextDigits = [...digits];
        nextDigits[index - 1] = "";
        onChange(nextDigits.join(""));
        focusBox(index - 1);
      }
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.row} accessibilityLabel="Six-digit verification code">
        {digits.map((digit, index) => {
          const isFocused = focusedIndex === index;
          const borderColor = error
            ? colors.errorText
            : isFocused
              ? colors.primary
              : digit
                ? colors.primaryLight
                : colors.borderStrong;

          return (
            <TextInput
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              value={digit}
              onChangeText={(text) => handleChangeText(index, text)}
              onKeyPress={(event) => handleKeyPress(index, event)}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex((current) => (current === index ? null : current))}
              editable={!disabled}
              keyboardType="number-pad"
              textContentType={index === 0 ? "oneTimeCode" : "none"}
              autoComplete={Platform.OS === "android" && index === 0 ? "sms-otp" : "off"}
              maxLength={OTP_LENGTH}
              selectTextOnFocus
              accessibilityLabel={`Digit ${index + 1} of ${OTP_LENGTH}`}
              accessibilityState={{ disabled }}
              selectionColor={colors.primary}
              style={[
                styles.box,
                typography.heading3,
                {
                  backgroundColor: colors.surface,
                  borderColor,
                  color: colors.textPrimary,
                },
                disabled && styles.disabled,
              ]}
            />
          );
        })}
      </View>

      {error && (
        <AppText variant="bodySmall" color="errorText" align="center" accessibilityRole="alert">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    gap: spacing[8],
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing[8],
    width: "100%",
  },
  box: {
    flex: 1,
    maxWidth: 50,
    minWidth: 40,
    minHeight: layout.minTouchTarget + 4,
    height: 54,
    borderWidth: 1.5,
    borderRadius: radii.medium,
    textAlign: "center",
    paddingVertical: 0,
  },
  disabled: {
    opacity: 0.55,
  },
});
