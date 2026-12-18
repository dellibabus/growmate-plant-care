import { Compass, House, ScanLine, Sprout, UserRound } from "lucide-react-native";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components";
import { HomeSection } from "@/features/home/components/HomeSection";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export type FutureDestination = "add" | "scan" | "explore";
export type HomeDestination = FutureDestination | "home" | "garden" | "profile";

const quickActions = [
  { id: "add", label: "Add a plant", icon: Sprout },
  { id: "scan", label: "Scan a plant", icon: ScanLine },
  { id: "explore", label: "Explore plants", icon: Compass },
] as const;

const tabs = [
  { id: "home", label: "Home", icon: House },
  { id: "garden", label: "Garden", icon: Sprout },
  { id: "scan", label: "Scan", icon: ScanLine },
  { id: "explore", label: "Explore", icon: Compass },
  { id: "profile", label: "Profile", icon: UserRound },
] as const;

// These Pressables use native style callbacks for layout and press feedback.
export function QuickActions({ onAction }: { onAction: (destination: FutureDestination) => void }) {
  const { colors, shadows } = useResolvedTheme();

  return (
    <HomeSection title="Quick actions">
      <View style={styles.quickRow}>
        {quickActions.map(({ id, label, icon: Icon }) => (
          <Pressable
            key={id}
            cssInterop={false}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => onAction(id)}
            style={({ pressed }) => [
              styles.tile, shadows.subtle,
              { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <View style={[styles.tileIcon, { backgroundColor: colors.background }]}>
              <Icon size={20} color={colors.primary} aria-hidden />
            </View>
            <AppText variant="caption" weight={600} align="center">{label}</AppText>
          </Pressable>
        ))}
      </View>
    </HomeSection>
  );
}

type TabBarProps = {
  activeTab?: "home" | "garden" | "scan" | "explore" | "profile";
  onSelect: (destination: HomeDestination) => void;
};

export function HomeTabBar({ activeTab = "home", onSelect }: TabBarProps) {
  const { colors } = useResolvedTheme();

  return (
    <View style={[styles.tabBar, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <View style={styles.tabs} accessibilityRole="tablist" accessibilityLabel="Main navigation">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = id === activeTab;
          const tone = active ? "primary" : "textSecondary";
          return (
            <Pressable
              key={id}
              cssInterop={false}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: active }}
              aria-selected={active}
              onPress={() => onSelect(id)}
              style={({ pressed }) => [styles.tab, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.tabIcon, active && { backgroundColor: `${colors.primaryLight}40` }]}>
                <Icon size={spacing[20]} color={colors[tone]} strokeWidth={active ? 2.4 : 1.8} aria-hidden />
              </View>
              <AppText
                variant="caption"
                color={tone}
                weight={active ? 700 : 500}
                align="center"
                numberOfLines={1}
                maxFontSizeMultiplier={1.3}
                style={styles.tabLabel}
              >{label}</AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  quickRow: { flexDirection: "row", gap: spacing[8] },
  tile: {
    flex: 1, minWidth: 0, minHeight: layout.minTouchTarget, alignItems: "center", justifyContent: "center",
    paddingVertical: spacing[12], paddingHorizontal: spacing[4], gap: spacing[8], borderWidth: 1, borderRadius: radii.large,
  },
  tileIcon: { width: spacing[40], height: spacing[40], borderRadius: radii.medium, alignItems: "center", justifyContent: "center" },
  tabBar: { borderTopWidth: 1, paddingVertical: spacing[4] },
  tabs: { width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center", flexDirection: "row" },
  tab: { flex: 1, minWidth: 0, minHeight: layout.minTouchTarget, alignItems: "center", justifyContent: "center", gap: spacing[4], paddingVertical: spacing[8] },
  tabIcon: { width: spacing[40], minHeight: 28, borderRadius: radii.pill, alignItems: "center", justifyContent: "center" },
  tabLabel: { width: "100%", includeFontPadding: false },
});
