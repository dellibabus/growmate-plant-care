import { useRouter } from "expo-router";
import Check from "lucide-react-native/icons/check";
import CheckCircle2 from "lucide-react-native/icons/check-circle-2";
import Plus from "lucide-react-native/icons/plus";
import Sprout from "lucide-react-native/icons/sprout";
import { useEffect, useState } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, View } from "react-native";

import { AppBottomSheet, AppButton, AppCard, AppText } from "@/components";
import {
  findExistingGardenPlant,
  type LibraryPlant,
  type PlantLocation,
  type SunlightPreference,
  type WateringFrequency,
} from "@/features/explore/data/plant-library";
import { localDateValue } from "@/features/garden/data/plant-care";
import { plantLocations, sunlightPreferences, wateringFrequencies } from "@/features/garden/types";
import { useGardenCollection } from "@/features/garden/use-garden-collection";
import { addGardenPlant, useGardenStore } from "@/store/garden";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

function SheetOptionGroup<T extends string>({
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

export function AddLibraryPlantSection({ userId, plant }: { userId: string; plant: LibraryPlant }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const { plants } = useGardenCollection(userId);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [location, setLocation] = useState<PlantLocation | undefined>(
    plant.suitableLocations.length === 1 ? plant.suitableLocations[0] : undefined,
  );
  const [watering, setWatering] = useState<WateringFrequency>(plant.watering);
  const [sunlight, setSunlight] = useState<SunlightPreference>(plant.sunlight);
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

  const existingPlant = findExistingGardenPlant(plant, plants);
  const linkedPlantId = addedPlantId ?? existingPlant?.id;

  function openAddSheet() {
    setLocation(plant.suitableLocations.length === 1 ? plant.suitableLocations[0] : undefined);
    setWatering(plant.watering);
    setSunlight(plant.sunlight);
    setAttempted(false);
    setSaveError(undefined);
    setSheetOpen(true);
  }

  async function confirmAdd() {
    if (saving) return;
    setAttempted(true);
    setSaveError(undefined);

    if (!location) return;
    if (existingPlant) {
      setSheetOpen(false);
      return;
    }

    setSaving(true);
    try {
      const saved = await addGardenPlant(userId, {
        name: plant.name,
        botanicalName: plant.botanicalName,
        librarySlug: plant.slug,
        category: plant.category,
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
              <View style={styles.copy}>
                <AppText variant="bodyMedium" weight={700} color="successText">
                  {addedPlantId ? `${plant.name} added to My Garden` : "Already in My Garden"}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {addedPlantId
                    ? "Your care schedule is ready. You can review or customize it anytime."
                    : "This plant is already part of your personal collection."}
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
            <AppButton
              useNativePressableStyle
              fullWidth
              size="medium"
              variant="outline"
              label="Go to My Garden"
              onPress={() => router.navigate("/garden")}
            />
          </>
        ) : (
          <>
            <AppText variant="bodySmall" color="textSecondary">
              Add {plant.name} to track watering reminders and care history in your garden.
            </AppText>
            <AppButton
              useNativePressableStyle
              fullWidth
              size="large"
              variant="primary"
              label="Add to My Garden"
              leadingIcon={Plus}
              onPress={openAddSheet}
            />
          </>
        )}
      </AppCard>

      <AppBottomSheet
        visible={sheetOpen}
        title={`Add ${plant.name}`}
        description="Review care preferences before saving to My Garden."
        onClose={() => { if (!saving) setSheetOpen(false); }}
        closeOnBackdrop={!saving}
        keyboardAware={false}
        animationType={reduceMotion ? "none" : "fade"}
      >
        <SheetOptionGroup
          label={plant.suitableLocations.length > 1 ? "Location (choose where you grow it)" : "Location"}
          options={plantLocations}
          value={location}
          onChange={setLocation}
          error={attempted && !location ? "Choose a location to add this plant." : undefined}
        />
        <SheetOptionGroup
          label="Watering frequency"
          options={wateringFrequencies}
          value={watering}
          onChange={setWatering}
        />
        <SheetOptionGroup
          label="Sunlight preference"
          options={sunlightPreferences}
          value={sunlight}
          onChange={setSunlight}
        />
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

const styles = StyleSheet.create({
  addedBanner: { flexDirection: "row", alignItems: "flex-start", gap: spacing[12] },
  copy: { flex: 1, minWidth: 0, gap: 2 },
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
