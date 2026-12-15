import { useFocusEffect, useNavigation, useRouter } from "expo-router";
import Check from "lucide-react-native/icons/check";
import Droplets from "lucide-react-native/icons/droplets";
import Sun from "lucide-react-native/icons/sun";
import { useCallback, useRef, useState, type ComponentRef } from "react";
import { BackHandler, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type LayoutChangeEvent } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppButton, AppCard, AppHeader, AppInput, AppScreen, AppText } from "@/components";
import type { AppIcon } from "@/components/types";
import { AddPlantPhoto } from "@/features/garden/components/AddPlantPhoto";
import { DateAddedField } from "@/features/garden/components/DateAddedField";
import { localDateValue } from "@/features/garden/data/plant-care";
import { plantCategories, plantLocations, sunlightPreferences, wateringFrequencies, type CollectionPlant, type NewPlant } from "@/features/garden/types";
import { addGardenPlant, editGardenPlant } from "@/store/garden";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type RequiredChoice = "category" | "location" | "watering" | "sunlight";
type Choices = Partial<Pick<NewPlant, RequiredChoice>>;
type FormSection = "details" | "care";
const isWeb = Platform.OS === "web";
const keyboardShowEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
const keyboardHideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

function ChoiceGroup<T extends string>({ label, options, value, onChange, error, icon: Icon }: {
  label: string;
  options: readonly T[];
  value?: T;
  onChange: (value: T) => void;
  error?: string;
  icon?: AppIcon;
}) {
  const { colors } = useResolvedTheme();

  return (
    <View style={styles.field}>
      <View style={styles.inline}>
        {Icon && <Icon size={spacing[16]} color={colors.primary} aria-hidden />}
        <AppText variant="label">{label}</AppText>
      </View>
      <View accessibilityRole="group" accessibilityLabel={label} style={styles.choices}>
        {options.map((option) => {
          const selected = option === value;
          return (
            <Pressable
              key={option}
              cssInterop={false}
              accessibilityRole="button"
              accessibilityLabel={`${label}, ${option}`}
              accessibilityState={{ selected }}
              aria-pressed={selected}
              onPress={() => onChange(option)}
              style={({ pressed }) => [styles.choice, {
                backgroundColor: selected ? colors.primary : colors.surface,
                borderColor: selected ? colors.primary : colors.borderStrong,
                opacity: pressed ? 0.8 : 1,
              }]}
            >
              <AppText variant="label" color={selected ? "onPrimary" : "textPrimary"} style={styles.choiceLabel}>
                {option}
              </AppText>
              {selected && <Check size={spacing[16]} color={colors.onPrimary} aria-hidden />}
            </Pressable>
          );
        })}
      </View>
      {error && <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">{error}</AppText>}
    </View>
  );
}

export function AddPlantScreen({ userId, plant }: { userId: string; plant?: CollectionPlant }) {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useResolvedTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const footerHeight = useRef(0);
  const sectionOffsets = useRef<Record<FormSection, number>>({ details: 0, care: 0 });
  const submitting = useRef(false);
  const [name, setName] = useState(plant?.name ?? "");
  const [botanicalName, setBotanicalName] = useState(plant?.botanicalName ?? "");
  const [choices, setChoices] = useState<Choices>(() => ({
    category: plant?.category, location: plant?.location, watering: plant?.watering, sunlight: plant?.sunlight,
  }));
  const [dateAdded, setDateAdded] = useState(() => plant ? plant.dateAdded : localDateValue());
  const [photoUri, setPhotoUri] = useState(plant?.photoUri);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const { category, location, watering, sunlight } = choices;

  const keepFocusedInputVisible = useCallback(() => {
    if (isWeb) return;
    requestAnimationFrame(() => {
      const input = TextInput.State.currentlyFocusedInput();
      if (input && Keyboard.isVisible()) {
        scroll.current?.scrollResponderScrollNativeHandleToKeyboard(input, footerHeight.current + spacing[8], true);
      }
    });
  }, []);

  useFocusEffect(useCallback(() => {
    if (isWeb) return;
    setKeyboardVisible(Keyboard.isVisible());
    const show = Keyboard.addListener(keyboardShowEvent, () => setKeyboardVisible(true));
    const hide = Keyboard.addListener(keyboardHideEvent, () => setKeyboardVisible(false));
    const back = Platform.OS === "android" ? BackHandler.addEventListener("hardwareBackPress", () => {
      if (!Keyboard.isVisible()) return false;
      Keyboard.dismiss();
      return true;
    }) : undefined;

    return () => {
      show.remove();
      hide.remove();
      back?.remove();
    };
  }, []));

  function selectChoice<K extends RequiredChoice>(field: K, value: NewPlant[K]) {
    Keyboard.dismiss();
    setChoices((current) => ({ ...current, [field]: value }));
  }

  function rememberOffset(section: FormSection, event: LayoutChangeEvent) {
    sectionOffsets.current[section] = event.nativeEvent.layout.y;
  }

  function goBack() {
    Keyboard.dismiss();
    if (plant) router.dismissTo({ pathname: "/plant/[id]", params: { id: plant.id } });
    else router.dismissTo("/garden");
  }

  async function savePlant() {
    if (submitting.current || photoBusy) return;
    Keyboard.dismiss();
    setAttempted(true);
    setSaveError(false);

    const plantName = name.trim();
    if (!plantName || !category || (!plant && (!location || !watering || !sunlight || !dateAdded))) {
      const section = !plantName || !category || !location ? "details" : "care";
      scroll.current?.scrollTo({ y: Math.max(0, sectionOffsets.current[section] - spacing[8]), animated: true });
      return;
    }

    submitting.current = true;
    setSaving(true);
    try {
      const details = { name: plantName, botanicalName: botanicalName.trim(), category, location, watering, sunlight, dateAdded, photoUri };
      if (plant) {
        if (!await editGardenPlant(userId, plant.id, details)) throw new Error("Plant was removed");
      } else if (location && watering && sunlight && dateAdded) {
        await addGardenPlant(userId, { ...details, location, watering, sunlight, dateAdded });
      }
    } catch {
      submitting.current = false;
      setSaving(false);
      setSaveError(true);
      return;
    }

    if (navigation.isFocused()) goBack();
  }

  return (
    <AppScreen padded={false} safeArea={isWeb}>
      <KeyboardAvoidingView behavior={isWeb ? undefined : "padding"} style={styles.fill}>
        <SafeAreaView edges={isWeb ? [] : keyboardVisible ? ["top", "left", "right"] : undefined} style={styles.fill}>
          <AppHeader title={plant ? "Edit Plant" : "Add a Plant"} onBack={goBack} backLabel={plant ? "Back to Plant Details" : "Back to My Garden"} style={styles.header} />
          <ScrollView
            ref={scroll}
            style={styles.fill}
            onLayout={keepFocusedInputVisible}
            contentContainerStyle={styles.form}
            contentInsetAdjustmentBehavior="never"
            automaticallyAdjustContentInsets={false}
            keyboardShouldPersistTaps="handled"
          >
            <AddPlantPhoto uri={photoUri} disabled={saving} onChange={setPhotoUri} onBusyChange={setPhotoBusy} />

            <AppCard gap={16} onLayout={(event) => rememberOffset("details", event)}>
              <AppText variant="bodyMedium" weight={700} accessibilityRole="header">Plant details</AppText>
              <AppInput
                label="Plant Name" placeholder="e.g. Monstera" value={name} onChangeText={setName}
                error={attempted && !name.trim() ? "Enter a plant name." : undefined}
                accessibilityHint="Required" maxLength={100} autoCapitalize="words" returnKeyType="done"
                submitBehavior="blurAndSubmit" onSubmitEditing={Keyboard.dismiss} onFocus={keepFocusedInputVisible}
              />
              <AppInput
                label="Scientific Name (optional)" placeholder="e.g. Monstera deliciosa"
                value={botanicalName} onChangeText={setBotanicalName} maxLength={120} returnKeyType="done"
                submitBehavior="blurAndSubmit" onSubmitEditing={Keyboard.dismiss} onFocus={keepFocusedInputVisible}
              />
              <ChoiceGroup label="Category" options={plantCategories} value={category} onChange={(value) => selectChoice("category", value)}
                error={attempted && !category ? "Choose a category." : undefined} />
              <ChoiceGroup label="Location" options={plantLocations} value={location} onChange={(value) => selectChoice("location", value)}
                error={attempted && !plant && !location ? "Choose a location." : undefined} />
            </AppCard>

            <AppCard gap={16} onLayout={(event) => rememberOffset("care", event)}>
              <AppText variant="bodyMedium" weight={700} accessibilityRole="header">Care preferences</AppText>
              <ChoiceGroup label="Watering frequency" icon={Droplets} options={wateringFrequencies} value={watering}
                onChange={(value) => selectChoice("watering", value)} error={attempted && !plant && !watering ? "Choose a watering frequency." : undefined} />
              <ChoiceGroup label="Sunlight preference" icon={Sun} options={sunlightPreferences} value={sunlight}
                onChange={(value) => selectChoice("sunlight", value)} error={attempted && !plant && !sunlight ? "Choose a sunlight preference." : undefined} />
            </AppCard>

            <AppCard><DateAddedField value={dateAdded} onChange={setDateAdded} /></AppCard>
          </ScrollView>

          <View
            onLayout={(event) => { footerHeight.current = event.nativeEvent.layout.height; }}
            style={[styles.footer, { borderColor: colors.border, backgroundColor: colors.background }]}
          >
            {saveError && (
              <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">Couldn’t save your plant. Please try again.</AppText>
            )}
            <AppButton useNativePressableStyle fullWidth size="large" label={plant ? "Save Changes" : "Save Plant"} leadingIcon={Check} loading={saving} disabled={photoBusy} onPress={savePlant} />
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>

    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center" },
  fill: { flex: 1 },
  form: {
    width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal, paddingTop: spacing[8], paddingBottom: spacing[16], gap: spacing[16],
  },
  field: { gap: spacing[8] },
  inline: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: spacing[8] },
  choice: {
    flexBasis: "47%", flexGrow: 1, minHeight: layout.minTouchTarget, borderWidth: 1, borderRadius: radii.medium,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing[4],
    paddingHorizontal: spacing[8], paddingVertical: spacing[8],
  },
  choiceLabel: { flexShrink: 1 },
  footer: {
    width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center", borderTopWidth: 1, gap: spacing[8],
    paddingHorizontal: layout.screenPaddingHorizontal, paddingVertical: spacing[12],
  },
});
