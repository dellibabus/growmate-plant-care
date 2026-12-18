import * as ImagePicker from "expo-image-picker";
import Camera from "lucide-react-native/icons/camera";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import ImageIcon from "lucide-react-native/icons/image";
import ImagePlus from "lucide-react-native/icons/image-plus";
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Image, Keyboard, Linking, Platform, Pressable, StyleSheet, View } from "react-native";

import { AppBottomSheet, AppButton, AppCard, AppLoader, AppText } from "@/components";
import { preparePlantPhoto } from "@/features/garden/data/plant-photo";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type Source = "camera" | "gallery";
type PhotoError = { message: string; showSettings?: boolean };
type Props = {
  uri?: string;
  disabled: boolean;
  onChange: Dispatch<SetStateAction<string | undefined>>;
  onBusyChange: (busy: boolean) => void;
};

const options: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsMultipleSelection: false,
  quality: 0.85,
  cameraType: ImagePicker.CameraType.back,
  preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
};

async function readPhoto(result: ImagePicker.ImagePickerResult) {
  if (result.canceled) return undefined;
  const asset = result.assets[0];
  if (!asset?.uri || (asset.type && asset.type !== "image")) throw new Error("Invalid plant photo");
  return preparePlantPhoto(asset.uri);
}

const invalidPhoto = { message: "This photo couldn’t be opened. Choose another photo or continue without one." };

export function AddPlantPhoto({ uri, disabled, onChange, onBusyChange }: Props) {
  const { colors } = useResolvedTheme();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<PhotoError>();
  const picking = useRef(false);
  const pendingSource = useRef<Source | null>(null);
  const pendingResult = useRef<ReturnType<typeof ImagePicker.getPendingResultAsync> | null>(null);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    let active = true;
    pendingResult.current ??= ImagePicker.getPendingResultAsync();

    void pendingResult.current.then(async (result) => {
      if (!active || !result || picking.current) return;
      if ("code" in result) {
        setError(invalidPhoto);
        return;
      }
      if (result.canceled) return;

      picking.current = true;
      setBusy(true);
      onBusyChange(true);
      try {
        const restoredUri = await readPhoto(result);
        if (active && restoredUri) onChange(restoredUri);
      } catch {
        if (active) setError(invalidPhoto);
      } finally {
        picking.current = false;
        if (active) {
          setBusy(false);
          onBusyChange(false);
        }
      }
    }).catch(() => {
      if (active) setError(invalidPhoto);
    });

    return () => { active = false; };
  }, [onBusyChange, onChange]);

  function openSources() {
    Keyboard.dismiss();
    setOpen(true);
  }

  async function launchPicker(source: Source) {
    try {
      if (Platform.OS !== "web") {
        if (source === "camera") {
          const permission = await ImagePicker.requestCameraPermissionsAsync();
          if (!permission.granted) {
            setError({
              message: permission.canAskAgain
                ? "Camera access was denied. Try again or choose a photo from your gallery."
                : "Camera access is off. Allow it in settings or choose a photo from your gallery.",
              showSettings: !permission.canAskAgain,
            });
            return;
          }
        } else {
          const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!permission.granted) {
            setError({
              message: permission.canAskAgain
                ? "Photo library access was denied. Try again or take a photo with the camera."
                : "Photo library access is off. Allow it in settings or take a photo with the camera.",
              showSettings: !permission.canAskAgain,
            });
            return;
          }
        }
      }

      const result = await (source === "camera"
        ? ImagePicker.launchCameraAsync(options)
        : ImagePicker.launchImageLibraryAsync(options));

      try {
        const nextUri = await readPhoto(result);
        if (nextUri) onChange(nextUri);
      } catch {
        setError(invalidPhoto);
      }
    } catch {
      setError({ message: source === "camera"
        ? "The camera couldn’t open. Try again or choose a photo from your gallery."
        : "The photo couldn’t be selected. Try another photo or continue without one." });
    } finally {
      picking.current = false;
      setBusy(false);
      onBusyChange(false);
    }
  }

  function choose(source: Source) {
    if (picking.current || disabled) return;
    picking.current = true;
    setBusy(true);
    onBusyChange(true);
    setError(undefined);
    setOpen(false);

    // UIKit must finish dismissing the sheet. Web pickers need the original tap.
    if (Platform.OS === "ios") pendingSource.current = source;
    else void launchPicker(source);
  }

  function onSheetDismissed() {
    const source = pendingSource.current;
    pendingSource.current = null;
    if (source) void launchPicker(source);
  }

  function removePhoto() {
    onChange(undefined);
    setError(undefined);
  }

  return (
    <View style={styles.container}>
      {uri ? (
        <AppCard padding={12} elevation="subtle">
          <Image
            key={uri} source={{ uri }} resizeMode="cover" accessible accessibilityLabel="Selected plant photo" accessibilityRole="image"
            resizeMethod="resize"
            style={[styles.preview, { backgroundColor: colors.background }]}
            onError={() => {
              onChange((current) => current === uri ? undefined : current);
              setError(invalidPhoto);
            }}
          />
          <View style={styles.actions}>
            <AppButton useNativePressableStyle size="small" variant="outline" label="Change Photo" disabled={busy || disabled} onPress={openSources} style={styles.action} />
            <AppButton useNativePressableStyle size="small" variant="ghost" label="Remove Photo" disabled={busy || disabled} onPress={removePhoto} style={styles.action} />
          </View>
        </AppCard>
      ) : (
        <AppCard padding={0} gap={0} elevation="subtle">
          <Pressable
            cssInterop={false} accessibilityRole="button" accessibilityLabel="Add Plant Photo"
            accessibilityHint="Optional camera or gallery photo" accessibilityState={{ disabled: busy || disabled }}
            disabled={busy || disabled} onPress={openSources}
            style={({ pressed }) => [styles.photo, { opacity: pressed ? 0.8 : 1 }]}
          >
            <View style={[styles.placeholder, { backgroundColor: `${colors.primaryLight}35` }]} aria-hidden>
              <ImagePlus size={spacing[32]} color={colors.primary} />
            </View>
            <View style={styles.copy}>
              <AppText variant="bodySmall" weight={700}>Add Plant Photo</AppText>
              <View style={styles.photoHint}>
                <Camera size={spacing[16]} color={colors.textSecondary} aria-hidden />
                <AppText variant="caption" color="textSecondary" style={styles.hintText}>Camera or gallery · Optional</AppText>
              </View>
            </View>
            <ChevronRight size={spacing[20]} color={colors.primary} aria-hidden />
          </Pressable>
        </AppCard>
      )}
      {busy && <AppLoader label="Preparing plant photo" showLabel />}
      {error && <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">{error.message}</AppText>}
      {error?.showSettings && (
        <AppButton useNativePressableStyle size="small" variant="outline" label="Open Settings" onPress={() => {
          void Linking.openSettings().catch(() => setError({ message: "Open your device settings to allow camera access." }));
        }} />
      )}

      <AppBottomSheet
        visible={open} title="Plant photo" onClose={() => setOpen(false)} onDismiss={onSheetDismissed}
        keyboardAware={false} showCloseButton={false}
      >
        <AppButton useNativePressableStyle fullWidth label="Take Photo" leadingIcon={Camera} onPress={() => choose("camera")} />
        <AppButton useNativePressableStyle fullWidth variant="outline" label="Choose from Gallery" leadingIcon={ImageIcon} onPress={() => choose("gallery")} />
        <AppButton useNativePressableStyle fullWidth variant="ghost" label="Cancel" onPress={() => setOpen(false)} />
      </AppBottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing[8] },
  photo: { flexDirection: "row", alignItems: "center", gap: spacing[12], padding: spacing[12] },
  placeholder: { width: spacing[64], height: spacing[64], borderRadius: radii.large, alignItems: "center", justifyContent: "center" },
  copy: { flex: 1, minWidth: 0, gap: spacing[4] },
  photoHint: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  hintText: { flexShrink: 1 },
  preview: { width: "100%", aspectRatio: 2.2, maxHeight: 224, borderRadius: radii.large },
  actions: { flexDirection: "row", gap: spacing[8] },
  action: { flex: 1, minWidth: 0 },
});
