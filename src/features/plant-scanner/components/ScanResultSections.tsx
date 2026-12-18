import { useRouter } from "expo-router";
import AlertTriangle from "lucide-react-native/icons/alert-triangle";
import Check from "lucide-react-native/icons/check";
import CheckCircle2 from "lucide-react-native/icons/check-circle-2";
import Leaf from "lucide-react-native/icons/leaf";
import Plus from "lucide-react-native/icons/plus";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import Sparkles from "lucide-react-native/icons/sparkles";
import Sprout from "lucide-react-native/icons/sprout";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, View } from "react-native";

import { AppBadge, AppBottomSheet, AppButton, AppCard, AppDivider, AppText } from "@/components";
import { localDateValue } from "@/features/garden/data/plant-care";
import {
  plantCategories,
  plantLocations,
  sunlightPreferences,
  wateringFrequencies,
  type CollectionPlant,
  type NewPlant,
  type PlantCategory,
} from "@/features/garden/types";
import { useGardenCollection } from "@/features/garden/use-garden-collection";
import type {
  PlantDiseaseData,
  PlantHealthData,
  PlantIdentificationData,
  PlantScanSuccessPayload,
} from "@/features/plant-scanner/scanner-service";
import { addGardenPlant, useGardenStore } from "@/store/garden";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

function normalizeName(value?: string) {
  return value?.trim().toLowerCase() ?? "";
}

function findDuplicatePlant(identification: PlantIdentificationData, plants: readonly CollectionPlant[]) {
  const targetName = normalizeName(identification.commonName);
  const targetScientific = normalizeName(identification.scientificName);
  return plants.find((plant) => {
    const existingName = normalizeName(plant.name);
    const existingScientific = normalizeName(plant.botanicalName);
    return (
      existingName === targetName ||
      (targetScientific !== "" && existingScientific === targetScientific)
    );
  });
}

function formatConfidence(confidence?: number): string | undefined {
  if (typeof confidence !== "number" || Number.isNaN(confidence)) return undefined;
  const percent = confidence <= 1 ? Math.round(confidence * 100) : Math.round(confidence);
  return `${Math.max(0, Math.min(100, percent))}% confidence`;
}

function SheetOptions<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: {
  label: string;
  options: readonly T[];
  value?: T;
  onChange: (next: T) => void;
  error?: string;
}) {
  const { colors } = useResolvedTheme();

  return (
    <View style={styles.sheetField}>
      <AppText variant="label">{label}</AppText>
      <View style={styles.optionRow} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => {
          const selected = option === value;
          return (
            <Pressable
              key={option}
              cssInterop={false}
              accessibilityRole="radio"
              accessibilityLabel={`${label}, ${option}`}
              accessibilityState={{ selected }}
              aria-selected={selected}
              onPress={() => onChange(option)}
              style={({ pressed }) => [
                styles.optionChip,
                {
                  backgroundColor: selected ? colors.primary : colors.surface,
                  borderColor: selected ? colors.primary : colors.borderStrong,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <AppText variant="caption" weight={selected ? 700 : 600} color={selected ? "onPrimary" : "textPrimary"}>
                {option}
              </AppText>
              {selected && <Check size={14} color={colors.onPrimary} aria-hidden />}
            </Pressable>
          );
        })}
      </View>
      {error && (
        <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">
          {error}
        </AppText>
      )}
    </View>
  );
}

function IdentificationCard({ identification }: { identification?: PlantIdentificationData }) {
  const { colors } = useResolvedTheme();
  const confidenceText = formatConfidence(identification?.confidence);

  return (
    <AppCard padding={16} gap={12} elevation="subtle">
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          <Sprout size={18} color={colors.primary} aria-hidden />
          <AppText variant="heading3" accessibilityRole="header">Plant Identification</AppText>
        </View>
        {confidenceText && <AppBadge label={confidenceText} status="info" />}
      </View>

      {identification ? (
        <View style={styles.fieldGroup}>
          <AppText variant="heading2">{identification.commonName}</AppText>
          {identification.scientificName ? (
            <AppText variant="bodyMedium" color="textSecondary" style={styles.scientific}>
              {identification.scientificName}
            </AppText>
          ) : (
            <AppText variant="caption" color="textSecondary">Scientific name unavailable</AppText>
          )}
        </View>
      ) : (
        <AppText variant="bodySmall" color="textSecondary">
          Plant identification details were not provided for this scan.
        </AppText>
      )}
    </AppCard>
  );
}

function HealthCard({ health }: { health?: PlantHealthData }) {
  const { colors } = useResolvedTheme();
  const badgeStatus = health?.status === "healthy" ? "success" : health?.status === "critical" ? "error" : "warning";

  return (
    <AppCard padding={16} gap={12} elevation="subtle">
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          <Leaf size={18} color={colors.primary} aria-hidden />
          <AppText variant="heading3" accessibilityRole="header">Plant Health</AppText>
        </View>
        {health && <AppBadge label={health.label} status={badgeStatus} />}
      </View>

      {health ? (
        <AppText variant="bodySmall" color="textSecondary">
          {health.explanation ?? "No additional health explanation provided."}
        </AppText>
      ) : (
        <AppText variant="bodySmall" color="textSecondary">
          Plant health assessment was not provided for this scan.
        </AppText>
      )}
    </AppCard>
  );
}

function DiseaseCard({ disease }: { disease?: PlantDiseaseData }) {
  const { colors } = useResolvedTheme();

  return (
    <AppCard padding={16} gap={12} elevation="subtle">
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          {disease?.detected ? (
            <AlertTriangle size={18} color={colors.warningText} aria-hidden />
          ) : (
            <ShieldCheck size={18} color={colors.successText} aria-hidden />
          )}
          <AppText variant="heading3" accessibilityRole="header">Disease Detection</AppText>
        </View>
        {disease && (
          <AppBadge
            label={disease.detected ? (disease.severity ?? "Detected") : "No disease detected"}
            status={disease.detected ? "warning" : "success"}
          />
        )}
      </View>

      {!disease ? (
        <AppText variant="bodySmall" color="textSecondary">
          Disease detection data was not provided for this scan.
        </AppText>
      ) : disease.detected ? (
        <View style={styles.fieldGroup}>
          <AppText variant="bodyMedium" weight={700}>{disease.name}</AppText>
          {disease.evidence && (
            <AppText variant="bodySmall" color="textSecondary">{disease.evidence}</AppText>
          )}
        </View>
      ) : (
        <AppText variant="bodySmall" color="textSecondary">
          {disease.summary ?? "No disease detected in the analyzed scan."}
        </AppText>
      )}
    </AppCard>
  );
}

function RecommendationsCard({ recommendations }: { recommendations?: readonly string[] }) {
  const { colors } = useResolvedTheme();

  return (
    <AppCard padding={16} gap={12} elevation="subtle">
      <View style={styles.titleRow}>
        <Sparkles size={18} color={colors.primary} aria-hidden />
        <AppText variant="heading3" accessibilityRole="header">Recommended Actions</AppText>
      </View>

      {recommendations && recommendations.length > 0 ? (
        <View style={styles.list}>
          {recommendations.map((item) => (
            <View key={item} style={styles.bulletRow}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} aria-hidden />
              <AppText variant="bodySmall" color="textSecondary" style={styles.bulletText}>{item}</AppText>
            </View>
          ))}
        </View>
      ) : (
        <AppText variant="bodySmall" color="textSecondary">
          No specific care actions were returned for this scan.
        </AppText>
      )}
    </AppCard>
  );
}

function ScanAddToGardenSection({
  userId,
  photoUri,
  identification,
}: {
  userId: string;
  photoUri: string;
  identification: PlantIdentificationData;
}) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const { plants } = useGardenCollection(userId);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [category, setCategory] = useState<PlantCategory | undefined>(identification.category);
  const [location, setLocation] = useState<NewPlant["location"] | undefined>(identification.location);
  const [watering, setWatering] = useState<NewPlant["watering"] | undefined>(identification.watering);
  const [sunlight, setSunlight] = useState<NewPlant["sunlight"] | undefined>(identification.sunlight);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const [addedPlantId, setAddedPlantId] = useState<string>();

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  const duplicate = findDuplicatePlant(identification, plants);
  const linkedPlantId = addedPlantId ?? duplicate?.id;

  function openSheet() {
    setCategory(identification.category);
    setLocation(identification.location);
    setWatering(identification.watering);
    setSunlight(identification.sunlight);
    setAttempted(false);
    setSaveError(undefined);
    setSheetOpen(true);
  }

  async function confirmAdd() {
    if (saving) return;
    setAttempted(true);
    setSaveError(undefined);

    if (!category || !location || !watering || !sunlight) return;
    if (duplicate) {
      setSheetOpen(false);
      return;
    }

    setSaving(true);
    try {
      const saved = await addGardenPlant(userId, {
        name: identification.commonName,
        botanicalName: identification.scientificName,
        photoUri,
        category,
        location,
        watering,
        sunlight,
        dateAdded: localDateValue(),
      });
      if (!saved) {
        setSaveError("Couldn’t add this plant. Please try again.");
        setSaving(false);
        return;
      }
      const createdId = useGardenStore.getState().gardens[userId]?.additions[0]?.id;
      setAddedPlantId(createdId);
      setSheetOpen(false);
    } catch {
      setSaveError("Couldn’t save your plant. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <AppCard padding={16} gap={12} elevation="subtle">
        {linkedPlantId ? (
          <>
            <View style={styles.addedBanner}>
              <CheckCircle2 size={spacing[20]} color={colors.successText} aria-hidden />
              <View style={styles.addedCopy}>
                <AppText variant="bodyMedium" weight={700} color="successText">
                  {addedPlantId ? `${identification.commonName} added to My Garden` : "Already in My Garden"}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {addedPlantId
                    ? "Your scanned photo and plant details have been saved."
                    : "This plant is already in your personal collection."}
                </AppText>
              </View>
            </View>
            <AppButton
              useNativePressableStyle
              fullWidth
              size="large"
              variant="primary"
              label="View in My Garden"
              leadingIcon={Sprout}
              onPress={() => router.push({ pathname: "/plant/[id]", params: { id: linkedPlantId } })}
            />
          </>
        ) : (
          <AppButton
            useNativePressableStyle
            fullWidth
            size="large"
            variant="primary"
            label="Add to My Garden"
            leadingIcon={Plus}
            onPress={openSheet}
          />
        )}
      </AppCard>

      <AppBottomSheet
        visible={sheetOpen}
        title={`Add ${identification.commonName}`}
        description="Confirm details before saving to My Garden."
        onClose={() => { if (!saving) setSheetOpen(false); }}
        closeOnBackdrop={!saving}
        keyboardAware={false}
        animationType={reduceMotion ? "none" : "fade"}
      >
        <SheetOptions
          label="Category"
          options={plantCategories}
          value={category}
          onChange={setCategory}
          error={attempted && !category ? "Choose a category." : undefined}
        />
        <SheetOptions
          label="Location"
          options={plantLocations}
          value={location}
          onChange={setLocation}
          error={attempted && !location ? "Choose a location." : undefined}
        />
        <SheetOptions
          label="Watering frequency"
          options={wateringFrequencies}
          value={watering}
          onChange={setWatering}
          error={attempted && !watering ? "Choose a watering frequency." : undefined}
        />
        <SheetOptions
          label="Sunlight preference"
          options={sunlightPreferences}
          value={sunlight}
          onChange={setSunlight}
          error={attempted && !sunlight ? "Choose a sunlight preference." : undefined}
        />
        <AppDivider />
        {saveError && (
          <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">
            {saveError}
          </AppText>
        )}
        <AppButton
          useNativePressableStyle
          fullWidth
          size="large"
          variant="primary"
          label="Save to My Garden"
          leadingIcon={Check}
          loading={saving}
          onPress={confirmAdd}
        />
      </AppBottomSheet>
    </>
  );
}

export function ScanResultSections({
  userId,
  photoUri,
  data,
}: {
  userId: string;
  photoUri: string;
  data: PlantScanSuccessPayload;
}) {
  return (
    <View style={styles.sections}>
      <IdentificationCard identification={data.identification} />
      <HealthCard health={data.health} />
      <DiseaseCard disease={data.disease} />
      <RecommendationsCard recommendations={data.recommendations} />
      {data.identification && (
        <ScanAddToGardenSection userId={userId} photoUri={photoUri} identification={data.identification} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sections: { gap: spacing[16] },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: spacing[8] },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing[8] },
  fieldGroup: { gap: spacing[4] },
  scientific: { fontStyle: "italic" },
  list: { gap: spacing[8] },
  bulletRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing[8] },
  dot: { width: 6, height: 6, borderRadius: radii.pill, marginTop: 7 },
  bulletText: { flex: 1, minWidth: 0 },
  addedBanner: { flexDirection: "row", alignItems: "flex-start", gap: spacing[12] },
  addedCopy: { flex: 1, minWidth: 0, gap: 2 },
  sheetField: { gap: spacing[8] },
  optionRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing[8] },
  optionChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[8],
    borderRadius: radii.medium,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing[4],
  },
});
