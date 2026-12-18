import { useRouter } from "expo-router";
import { BookOpen, CalendarDays, Check, ChevronRight, CircleAlert, Droplets, Ellipsis, Leaf, MapPin, NotebookPen, Pencil, Sprout, Sun, Tag, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Image, StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppBadge, AppBottomSheet, AppButton, AppCard, AppDivider, AppHeader, AppIconButton, AppScreen, AppText } from "@/components";
import type { AppIcon } from "@/components/types";
import { findLibraryPlantForGardenPlant } from "@/features/explore/data/plant-library";
import { careLabels, currentCareTask, formatLocalDate, wateringReminder } from "@/features/garden/data/plant-care";
import type { CollectionPlant } from "@/features/garden/types";
import { overviewImage } from "@/features/home/data/home-mock-data";
import { completeGardenCare, deleteGardenPlant } from "@/store/garden";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type Dialog = "menu" | "delete";

function PlantImage({ plant }: { plant: CollectionPlant }) {
  const { colors } = useResolvedTheme();
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const contentWidth = Math.min(width - left - right, layout.formMaxWidth) - 2 * layout.screenPaddingHorizontal;
  const photoStyle = { width: "100%" as const, height: Math.min(300, Math.round(contentWidth / 1.45)), backgroundColor: colors.border };
  const [failed, setFailed] = useState(0);
  const custom = !!plant.photoUri && failed === 0;
  const sources = [plant.photoUri ? { uri: plant.photoUri } : undefined, plant.image, overviewImage].filter(Boolean);
  const source = sources[failed];
  if (!source) {
    return <View style={[photoStyle, styles.fallback]} aria-hidden><Sprout size={spacing[40]} color={colors.primary} /></View>;
  }

  return (
    <Image
      source={source} resizeMode="cover" resizeMethod={custom ? "resize" : undefined}
      style={photoStyle} onError={() => setFailed((attempt) => attempt + 1)} aria-hidden
    />
  );
}

function DetailRow({ icon: Icon, label, value, note }: { icon: AppIcon; label: string; value?: string; note?: string }) {
  const { colors } = useResolvedTheme();
  return (
    <View style={styles.detailRow}>
      <View style={[styles.iconTile, { backgroundColor: colors.background }]} aria-hidden>
        <Icon size={spacing[20]} color={colors.primary} />
      </View>
      <View style={styles.detailCopy}>
        <AppText variant="caption" color="textSecondary">{label}</AppText>
        <AppText variant="bodySmall" weight={600} color={value ? "textPrimary" : "textSecondary"}>{value ?? "Not recorded"}</AppText>
        {note && <AppText variant="caption" color="textSecondary">{note}</AppText>}
      </View>
    </View>
  );
}

export function PlantDetailsScreen({ userId, plant }: { userId: string; plant: CollectionPlant }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const [dialog, setDialog] = useState<Dialog>();
  const [working, setWorking] = useState<"care" | "delete">();
  const [feedback, setFeedback] = useState<{ message: string; error?: boolean }>();
  const healthy = plant.health === "healthy";
  const healthLabel = healthy ? "Healthy" : "Needs attention";
  const HealthIcon = healthy ? Leaf : CircleAlert;
  const task = currentCareTask(plant);
  const reminder = wateringReminder(plant);
  const libraryPlant = findLibraryPlantForGardenPlant(plant);
  const journalCount = plant.journal?.length ?? 0;
  const confirmingDelete = dialog === "delete";
  const back = () => router.dismissTo("/garden");
  const edit = () => {
    setDialog(undefined);
    router.push({ pathname: "/plant/[id]/edit", params: { id: plant.id } });
  };

  async function completeCare() {
    if (!task || working) return;
    setWorking("care");
    setFeedback(undefined);
    try {
      const completed = await completeGardenCare(userId, plant.id, task.key);
      if (completed) setFeedback({ message: "Care recorded." });
    } catch {
      setFeedback({ message: "Couldn’t record care. Please try again.", error: true });
    } finally {
      setWorking(undefined);
    }
  }

  async function deletePlant() {
    if (working) return;
    setWorking("delete");
    setFeedback(undefined);
    try {
      await deleteGardenPlant(userId, plant.id);
      back();
    } catch {
      setWorking(undefined);
      setFeedback({ message: "Couldn’t delete the plant. Please try again.", error: true });
    }
  }

  function closeDialog() {
    if (working !== "delete") setDialog(undefined);
  }

  return (
    <AppScreen
      scrollable padded={false} contentStyle={styles.content}
      scrollProps={{ contentInsetAdjustmentBehavior: "never", automaticallyAdjustContentInsets: false }}
      header={
        <AppHeader title="Plant Details" backLabel="Back to My Garden" onBack={back} style={styles.header}
          rightActions={<AppIconButton useNativePressableStyle icon={Ellipsis} accessibilityLabel="More plant actions" onPress={() => setDialog("menu")} />} />
      }
    >
      <AppCard padding={0} gap={0} elevation="subtle" style={styles.hero}>
        <PlantImage key={plant.photoUri} plant={plant} />
        <View style={styles.heroCopy}>
          <AppText variant="heading1" accessibilityRole="header">{plant.name}</AppText>
          {!!plant.botanicalName && <AppText color="textSecondary" style={styles.scientific}>{plant.botanicalName}</AppText>}
          <View style={styles.badges}>
            <AppBadge label={plant.category} icon={Tag} />
            {plant.location && <AppBadge label={plant.location === "Indoor" ? "Grown indoors" : "Grown outdoors"} icon={MapPin} />}
            <AppBadge label={healthLabel} status={healthy ? "success" : "warning"} icon={HealthIcon} />
          </View>
        </View>
      </AppCard>

      <AppCard padding={16} gap={12}>
        <AppText variant="heading3" accessibilityRole="header">Plant health</AppText>
        <View style={[styles.health, { backgroundColor: healthy ? `${colors.success}1A` : `${colors.accent}30` }]}>
          <HealthIcon size={spacing[24]} color={healthy ? colors.successText : colors.warningText} aria-hidden />
          <View style={styles.detailCopy}>
            <AppText variant="label" weight={700} color={healthy ? "successText" : "warningText"}>{healthLabel}</AppText>
            <AppText variant="bodySmall" color="textSecondary">Next care</AppText>
            <AppText variant="bodyMedium" weight={600}>{plant.nextCare || "No reminder scheduled"}</AppText>
          </View>
        </View>
        {plant.care && <DetailRow icon={CalendarDays} label="Last care" value={formatLocalDate(plant.care.date)} />}
      </AppCard>

      <AppCard padding={16} gap={12}>
        <AppText variant="heading3" accessibilityRole="header">Care actions</AppText>
        {task ? (
          <AppButton useNativePressableStyle fullWidth label={careLabels[task.kind]}
            leadingIcon={task.kind === "water" ? Droplets : task.kind === "soil" ? Sprout : Check}
            loading={working === "care"} disabled={working === "delete"} onPress={completeCare} />
        ) : <AppText variant="bodySmall" color="textSecondary">No care action is due right now.</AppText>}
        {feedback && dialog !== "delete" && <AppText accessibilityLiveRegion="polite" accessibilityRole={feedback.error ? "alert" : undefined}
          variant="bodySmall" color={feedback.error ? "errorText" : "successText"}>{feedback.message}</AppText>}
        <AppButton useNativePressableStyle fullWidth variant="outline" label="View Care Schedule" leadingIcon={CalendarDays}
          onPress={() => router.push({ pathname: "/care-schedule", params: { plantId: plant.id } })} />
      </AppCard>

      <AppCard padding={16} gap={12}>
        <AppText variant="heading3" accessibilityRole="header">Plant information</AppText>
        <DetailRow icon={Sprout} label="Plant name" value={plant.name} />
        {!!plant.botanicalName && <DetailRow icon={Leaf} label="Scientific name" value={plant.botanicalName} />}
        <DetailRow icon={Tag} label="Category" value={plant.category} />
        <AppDivider />
        <AppText variant="bodyMedium" weight={700} accessibilityRole="header">Care preferences</AppText>
        <DetailRow icon={Droplets} label="Watering frequency" value={plant.watering} note={reminder ? `Next watering · ${reminder}` : undefined} />
        <DetailRow icon={Sun} label="Sunlight" value={plant.sunlight} />
        <DetailRow icon={MapPin} label="Location" value={plant.location} />
        <DetailRow icon={CalendarDays} label="Date added" value={plant.dateAdded ? formatLocalDate(plant.dateAdded) : undefined} />
      </AppCard>

      <AppCard padding={12} gap={4}>
        {libraryPlant && (
          <AppButton useNativePressableStyle fullWidth variant="ghost" label="Care Guide" leadingIcon={Leaf} trailingIcon={ChevronRight}
            onPress={() => router.push({ pathname: "/explore/[slug]/care-guide", params: { slug: libraryPlant.slug } })} style={styles.link} />
        )}
        <AppButton useNativePressableStyle fullWidth variant="ghost" label="Care History" leadingIcon={BookOpen} trailingIcon={ChevronRight}
          onPress={() => router.push({ pathname: "/plant/[id]/history", params: { id: plant.id } })} style={styles.link} />
        <AppButton useNativePressableStyle fullWidth variant="ghost"
          label={journalCount > 0 ? `Growth Journal (${journalCount})` : "Growth Journal"}
          leadingIcon={NotebookPen} trailingIcon={ChevronRight}
          onPress={() => router.push({ pathname: "/plant/[id]/journal", params: { id: plant.id } })} style={styles.link} />
        <AppButton useNativePressableStyle fullWidth variant="ghost" label="Edit Plant" leadingIcon={Pencil} trailingIcon={ChevronRight}
          onPress={edit} style={styles.link} />
      </AppCard>

      <AppBottomSheet visible={dialog === "menu" || confirmingDelete} title={confirmingDelete ? "Delete plant?" : "Plant actions"}
        description={confirmingDelete ? `This will remove ${plant.name} from My Garden.` : undefined}
        onClose={closeDialog} keyboardAware={false} animationType="none" showCloseButton={!confirmingDelete} closeOnBackdrop={working !== "delete"}>
        {confirmingDelete ? (
          <>
            {feedback?.error && <AppText accessibilityRole="alert" color="errorText">{feedback.message}</AppText>}
            <AppButton useNativePressableStyle fullWidth label="Delete Plant" loading={working === "delete"} onPress={deletePlant}
              style={{ backgroundColor: colors.errorText, borderColor: colors.errorText }} />
            <AppButton useNativePressableStyle fullWidth variant="ghost" label="Cancel" disabled={working === "delete"} onPress={closeDialog} />
          </>
        ) : (
          <>
            <AppButton useNativePressableStyle fullWidth variant="outline" label="Edit Plant" leadingIcon={Pencil} onPress={edit} />
            <AppButton useNativePressableStyle fullWidth variant="outline" label="Delete Plant" leadingIcon={Trash2}
              onPress={() => { setFeedback(undefined); setDialog("delete"); }} />
          </>
        )}
      </AppBottomSheet>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center" },
  content: {
    width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal, paddingTop: spacing[8], paddingBottom: spacing[24], gap: spacing[16],
  },
  hero: { overflow: "hidden" },
  fallback: { alignItems: "center", justifyContent: "center" },
  heroCopy: { padding: spacing[16], gap: spacing[4] },
  scientific: { fontStyle: "italic" },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: spacing[8], marginTop: spacing[8] },
  health: { flexDirection: "row", alignItems: "flex-start", gap: spacing[12], padding: spacing[12], borderRadius: radii.medium },
  detailRow: { flexDirection: "row", alignItems: "center", gap: spacing[12] },
  iconTile: { width: spacing[40], height: spacing[40], borderRadius: radii.medium, alignItems: "center", justifyContent: "center" },
  detailCopy: { flex: 1, gap: spacing[4] },
  link: { justifyContent: "flex-start" },
});
