import ChevronRight from "lucide-react-native/icons/chevron-right";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Switch, View } from "react-native";

import { AppCard, AppText } from "@/components";
import type { AppIcon } from "@/components/types";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type SectionProps = {
  title: string;
  children: ReactNode;
};

export function SettingsSection({ title, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <AppText variant="label" color="textSecondary" accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </AppText>
      <AppCard elevation="subtle" style={styles.card}>
        {children}
      </AppCard>
    </View>
  );
}

export function SettingsRowDivider() {
  const { colors } = useResolvedTheme();
  return <View style={[styles.insetDivider, { backgroundColor: colors.border }]} />;
}

type RowProps = {
  icon: AppIcon;
  title: string;
  subtitle?: string;
  value?: string;
  tone?: "default" | "danger";
  onPress: () => void;
  accessibilityHint?: string;
};

export function SettingsRow({
  icon: Icon,
  title,
  subtitle,
  value,
  tone = "default",
  onPress,
  accessibilityHint,
}: RowProps) {
  const { colors } = useResolvedTheme();
  const iconColor = tone === "danger" ? colors.errorText : colors.primary;
  const titleColor = tone === "danger" ? "errorText" : "textPrimary";

  return (
    <Pressable
      cssInterop={false}
      accessibilityRole="button"
      accessibilityLabel={value ? `${title}, ${value}` : title}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: colors.background },
      ]}
    >
      <View
        style={[
          styles.iconBadge,
          {
            backgroundColor: tone === "danger" ? `${colors.errorText}14` : colors.background,
            borderColor: tone === "danger" ? `${colors.errorText}33` : colors.border,
          },
        ]}
      >
        <Icon size={18} color={iconColor} aria-hidden />
      </View>
      <View style={styles.rowCopy}>
        <AppText variant="bodyMedium" weight={600} color={titleColor}>
          {title}
        </AppText>
        {subtitle && (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        )}
      </View>
      <View style={styles.rowTrailing}>
        {value && (
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
            {value}
          </AppText>
        )}
        <ChevronRight size={18} color={colors.textSecondary} aria-hidden />
      </View>
    </Pressable>
  );
}

type ToggleRowProps = {
  icon: AppIcon;
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
};

export function SettingsToggleRow({ icon: Icon, title, subtitle, value, onValueChange }: ToggleRowProps) {
  const { colors } = useResolvedTheme();

  return (
    <Pressable
      cssInterop={false}
      accessibilityRole="switch"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: colors.background },
      ]}
    >
      <View style={[styles.iconBadge, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <Icon size={18} color={colors.primary} aria-hidden />
      </View>
      <View style={styles.rowCopy}>
        <AppText variant="bodyMedium" weight={600}>{title}</AppText>
        {subtitle && (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.borderStrong, true: colors.primary }}
        thumbColor={colors.onPrimary}
        ios_backgroundColor={colors.borderStrong}
        aria-hidden
      />
    </Pressable>
  );
}

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  icon?: AppIcon;
};

type SegmentedSelectorProps<T extends string> = {
  label: string;
  subtitle?: string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
};

export function SegmentedSelector<T extends string>({
  label,
  subtitle,
  options,
  value,
  onChange,
}: SegmentedSelectorProps<T>) {
  const { colors, shadows } = useResolvedTheme();

  return (
    <View style={styles.selectorBlock}>
      <View style={styles.selectorHeader}>
        <AppText variant="bodyMedium" weight={600}>{label}</AppText>
        {subtitle && (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        )}
      </View>
      <View
        style={[styles.segmentTrack, { backgroundColor: colors.background, borderColor: colors.border }]}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
      >
        {options.map((option) => {
          const selected = option.value === value;
          const Icon = option.icon;
          return (
            <Pressable
              key={option.value}
              cssInterop={false}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected }}
              aria-selected={selected}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.segment,
                selected && [shadows.subtle, { backgroundColor: colors.primary }],
                !selected && pressed && { opacity: 0.7 },
              ]}
            >
              {Icon && (
                <Icon
                  size={16}
                  color={selected ? colors.onPrimary : colors.textSecondary}
                  aria-hidden
                />
              )}
              <AppText
                variant="bodySmall"
                weight={selected ? 700 : 500}
                color={selected ? "onPrimary" : "textPrimary"}
                numberOfLines={1}
                maxFontSizeMultiplier={1.25}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing[8] },
  sectionTitle: { paddingHorizontal: spacing[4] },
  card: { overflow: "hidden", padding: 0, gap: 0 },
  insetDivider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: spacing[16] + spacing[40] + spacing[12],
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[12],
    minHeight: layout.minTouchTarget + spacing[8],
    paddingHorizontal: spacing[16],
    paddingVertical: spacing[12],
  },
  iconBadge: {
    width: spacing[40],
    height: spacing[40],
    borderRadius: radii.medium,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  rowCopy: { flex: 1, minWidth: 0, gap: 2 },
  rowTrailing: { flexDirection: "row", alignItems: "center", gap: spacing[4], maxWidth: "40%" },
  selectorBlock: { padding: spacing[16], gap: spacing[12] },
  selectorHeader: { gap: 2 },
  segmentTrack: {
    flexDirection: "row",
    padding: spacing[4],
    borderRadius: radii.large,
    borderWidth: 1,
    gap: spacing[4],
  },
  segment: {
    flex: 1,
    minWidth: 0,
    minHeight: layout.minTouchTarget,
    borderRadius: radii.medium,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[4],
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[8],
  },
});
