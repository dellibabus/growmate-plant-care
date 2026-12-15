import { HeartPulse, Leaf, Sprout } from "lucide-react-native";
import { Image, StyleSheet, View } from "react-native";

import { AppCard, AppHeading, AppText } from "@/components";
import { overviewImage } from "@/features/home/data/home-mock-data";
import { palettes } from "@/theme/colors";
import { spacing } from "@/theme/spacing";

const forest = palettes.light;
export function GardenOverview({ total, healthy }: { total: number; healthy: number }) {
  const stats = [
    { value: total, label: "Total plants", icon: Sprout, tone: forest.onPrimary },
    { value: healthy, label: "Healthy plants", icon: Leaf, tone: forest.primaryLight },
    { value: total - healthy, label: "Need attention", icon: HeartPulse, tone: forest.accent },
  ];
  return (
    <AppCard padding={20} gap={16} border="none" radius="container" elevation="raised" style={styles.card}>
      <Image source={overviewImage} resizeMode="cover" style={styles.image} aria-hidden />
      <View pointerEvents="none" style={styles.imageTint} />
      <AppHeading variant="heading3" style={styles.title}>Garden overview</AppHeading>
      <View style={styles.stats}>
        {stats.map(({ value, label, icon: Icon, tone }, index) => (
          <View key={label} style={[styles.stat, index > 0 && styles.separator]}>
            <Icon size={16} color={tone} aria-hidden />
            <AppText variant="heading2" weight={700} style={[styles.value, { color: tone }]}>{value}</AppText>
            <AppText variant="caption" weight={600} style={styles.label}>{label}</AppText>
          </View>
        ))}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: forest.primary, overflow: "hidden" },
  image: { position: "absolute", right: 0, top: 0, bottom: 0, height: "100%", width: "57%", opacity: 0.5 },
  imageTint: { ...StyleSheet.absoluteFill, backgroundColor: forest.textPrimary, opacity: 0.36 },
  title: { color: forest.onPrimary, letterSpacing: -0.4 },
  stats: { flexDirection: "row" },
  stat: { flex: 1, minWidth: 0, alignItems: "flex-start", gap: spacing[4] },
  separator: { paddingStart: spacing[12], borderStartWidth: 1, borderColor: `${forest.onPrimary}40` },
  value: { letterSpacing: -0.7 },
  label: { color: forest.onPrimary },
});
