import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import Camera from "lucide-react-native/icons/camera";
import CheckCircle2 from "lucide-react-native/icons/check-circle-2";
import ImageIcon from "lucide-react-native/icons/image";
import RefreshCw from "lucide-react-native/icons/refresh-cw";
import ScanLine from "lucide-react-native/icons/scan-line";
import Sparkles from "lucide-react-native/icons/sparkles";
import Sprout from "lucide-react-native/icons/sprout";
import Sun from "lucide-react-native/icons/sun";
import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  AccessibilityInfo,
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBadge, AppButton, AppCard, AppHeading, AppLoader, AppScreen, AppText } from "@/components";
import { APP_NAME } from "@/constants/app";
import { preparePlantPhoto } from "@/features/garden/data/plant-photo";
import { HomeTabBar, type HomeDestination } from "@/features/home/components/HomeActions";
import { createPendingScanSession, isValidScanPhotoUri } from "@/features/plant-scanner/scanner-service";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type Source = "camera" | "gallery";
type ScannerError = { message: string; showSettings?: boolean };

const lightEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-emblem.png");
const darkEmblem: ImageSourcePropType = require("../../../../assets/branding/growmate-icon-adaptive.png");
const wordmark: ImageSourcePropType = require("../../../../assets/branding/growmate-wordmark.png");

const pickerOptions: ImagePicker.ImagePickerOptions = {
  mediaTypes: ["images"],
  allowsMultipleSelection: false,
  quality: 0.85,
  cameraType: ImagePicker.CameraType.back,
  preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
};

const photoTips = [
  { text: "Keep the plant clearly visible.", icon: Sprout },
  { text: "Use natural lighting.", icon: Sun },
  { text: "Avoid blurry photos.", icon: Camera },
  { text: "Include affected leaves if checking plant health.", icon: Sparkles },
] as const;

const invalidPhotoError: ScannerError = {
  message: "This photo couldn’t be opened. Please try another photo.",
};

async function readPickedPhoto(result: ImagePicker.ImagePickerResult) {
  if (result.canceled) return undefined;
  const asset = result.assets[0];
  if (!asset?.uri || (asset.type && asset.type !== "image")) {
    throw new Error("Invalid plant photo");
  }
  return preparePlantPhoto(asset.uri);
}

export function PlantScannerScreen() {
  const router = useRouter();
  const { colors, scheme } = useResolvedTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const picking = useRef(false);
  const pendingAndroidResult = useRef<ReturnType<typeof ImagePicker.getPendingResultAsync> | null>(null);

  const [photoUri, setPhotoUri] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ScannerError>();
  const [reduceMotion, setReduceMotion] = useState(false);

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

  useEffect(() => {
    if (Platform.OS !== "android") return;
    let active = true;
    pendingAndroidResult.current ??= ImagePicker.getPendingResultAsync();

    void pendingAndroidResult.current
      .then(async (result) => {
        if (!active || !result || picking.current) return;
        if ("code" in result) {
          setError(invalidPhotoError);
          return;
        }
        if (result.canceled) return;

        picking.current = true;
        setBusy(true);
        try {
          const restored = await readPickedPhoto(result);
          if (active && restored) {
            setPhotoUri(restored);
            setError(undefined);
          }
        } catch {
          if (active) setError(invalidPhotoError);
        } finally {
          picking.current = false;
          if (active) setBusy(false);
        }
      })
      .catch(() => {
        if (active) setError(invalidPhotoError);
      });

    return () => {
      active = false;
    };
  }, []);

  async function pickFrom(source: Source) {
    if (picking.current || busy) return;
    picking.current = true;
    setBusy(true);
    setError(undefined);

    try {
      if (Platform.OS !== "web") {
        if (source === "camera") {
          const permission = await ImagePicker.requestCameraPermissionsAsync();
          if (!permission.granted) {
            setError({
              message: permission.canAskAgain
                ? "Camera access was denied. Try again or choose a photo from your gallery."
                : "Camera access is off. Allow camera access in device settings or choose a photo from your gallery.",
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
                : "Photo library access is off. Allow photo access in device settings or take a photo with the camera.",
              showSettings: !permission.canAskAgain,
            });
            return;
          }
        }
      }

      const result = await (source === "camera"
        ? ImagePicker.launchCameraAsync(pickerOptions)
        : ImagePicker.launchImageLibraryAsync(pickerOptions));

      try {
        const nextUri = await readPickedPhoto(result);
        if (nextUri) {
          setPhotoUri(nextUri);
        }
      } catch {
        setError(invalidPhotoError);
      }
    } catch {
      setError({
        message:
          source === "camera"
            ? "The camera couldn’t open. Try again or choose a photo from your gallery."
            : "Your photo library couldn’t open. Try again or take a photo instead.",
      });
    } finally {
      picking.current = false;
      setBusy(false);
    }
  }

  function handleContinue() {
    if (!isValidScanPhotoUri(photoUri) || busy) {
      setError({ message: "Select or capture a plant photo before continuing." });
      return;
    }
    setError(undefined);
    const scanId = createPendingScanSession(photoUri);
    router.push({ pathname: "/scan/result", params: { scanId } });
  }

  function selectDestination(destination: HomeDestination) {
    if (destination === "scan") {
      scroll.current?.scrollTo({ y: 0, animated: !reduceMotion });
    } else if (destination === "home") {
      router.dismissTo("/home");
    } else if (destination === "garden") {
      router.navigate("/garden");
    } else if (destination === "explore") {
      router.navigate("/explore");
    } else if (destination === "profile") {
      router.navigate("/profile");
    }
  }

  return (
    <AppScreen safeArea={false} padded={false}>
      <SafeAreaView edges={["top", "left", "right"]} style={styles.frame}>
        <ScrollView
          ref={scroll}
          style={styles.frame}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <View style={styles.brand}>
                <View style={styles.emblemFrame}>
                  <Image
                    source={scheme === "dark" ? darkEmblem : lightEmblem}
                    style={[styles.emblem, scheme === "dark" && styles.darkEmblem]}
                    resizeMode="contain"
                    aria-hidden
                  />
                </View>
                <Image
                  source={wordmark}
                  style={[styles.wordmark, scheme === "dark" && { tintColor: colors.primary }]}
                  resizeMode="contain"
                  accessibilityLabel={APP_NAME}
                />
              </View>
              <View style={styles.copy}>
                <AppHeading variant="heading1" style={styles.title}>Plant Scanner</AppHeading>
                <AppText variant="bodySmall" color="textSecondary">
                  Identify your plant and understand its needs.
                </AppText>
              </View>
            </View>

            {photoUri ? (
              <AppCard padding={16} gap={16} radius="large" elevation="subtle">
                <View style={styles.previewTop}>
                  <AppBadge label="Photo ready" status="success" icon={CheckCircle2} />
                </View>

                <Image
                  key={photoUri}
                  source={{ uri: photoUri }}
                  resizeMode="cover"
                  resizeMethod="resize"
                  accessible
                  accessibilityRole="image"
                  accessibilityLabel="Selected plant photo preview"
                  style={[styles.previewImage, { backgroundColor: colors.background }]}
                  onError={() => {
                    setPhotoUri(undefined);
                    setError(invalidPhotoError);
                  }}
                />

                <View style={styles.replaceRow}>
                  <AppButton
                    useNativePressableStyle
                    variant="outline"
                    size="medium"
                    label="Retake Photo"
                    leadingIcon={RefreshCw}
                    disabled={busy}
                    onPress={() => { void pickFrom("camera"); }}
                    style={styles.replaceBtn}
                  />
                  <AppButton
                    useNativePressableStyle
                    variant="secondary"
                    size="medium"
                    label="Choose Another"
                    leadingIcon={ImageIcon}
                    disabled={busy}
                    onPress={() => { void pickFrom("gallery"); }}
                    style={styles.replaceBtn}
                  />
                </View>

                <AppButton
                  useNativePressableStyle
                  variant="primary"
                  size="large"
                  label="Continue"
                  leadingIcon={ScanLine}
                  fullWidth
                  disabled={!photoUri || busy}
                  onPress={handleContinue}
                />
              </AppCard>
            ) : (
              <AppCard padding={20} gap={20} radius="large" elevation="subtle">
                <View style={[styles.viewfinder, { backgroundColor: colors.background, borderColor: colors.borderStrong }]}>
                  <View style={[styles.corner, styles.cornerTopLeft, { borderColor: colors.primary }]} aria-hidden />
                  <View style={[styles.corner, styles.cornerTopRight, { borderColor: colors.primary }]} aria-hidden />
                  <View style={[styles.corner, styles.cornerBottomLeft, { borderColor: colors.primary }]} aria-hidden />
                  <View style={[styles.corner, styles.cornerBottomRight, { borderColor: colors.primary }]} aria-hidden />

                  <View style={[styles.scannerCircle, { backgroundColor: `${colors.primaryLight}33` }]} aria-hidden>
                    <ScanLine size={spacing[32]} color={colors.primary} />
                  </View>

                  <View style={styles.introCopy}>
                    <AppHeading variant="heading2" align="center">
                      Let’s take a closer look
                    </AppHeading>
                    <AppText variant="bodySmall" color="textSecondary" align="center">
                      Take a clear photo of your plant to get started.
                    </AppText>
                  </View>
                </View>

                <View style={styles.actions}>
                  <AppButton
                    useNativePressableStyle
                    variant="primary"
                    size="large"
                    label="Take a Photo"
                    leadingIcon={Camera}
                    fullWidth
                    disabled={busy}
                    onPress={() => { void pickFrom("camera"); }}
                  />
                  <AppButton
                    useNativePressableStyle
                    variant="outline"
                    size="large"
                    label="Choose from Gallery"
                    leadingIcon={ImageIcon}
                    fullWidth
                    disabled={busy}
                    onPress={() => { void pickFrom("gallery"); }}
                  />
                </View>
              </AppCard>
            )}

            {busy && (
              <AppCard padding={16} elevation="subtle">
                <AppLoader label="Preparing plant photo" showLabel />
              </AppCard>
            )}

            {error && (
              <AppCard padding={16} gap={12} elevation="subtle" style={{ borderColor: colors.errorText }}>
                <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">
                  {error.message}
                </AppText>
                {error.showSettings && (
                  <AppButton
                    useNativePressableStyle
                    size="small"
                    variant="outline"
                    label="Open Settings"
                    onPress={() => {
                      void Linking.openSettings().catch(() => {
                        setError({ message: "Open your device settings to allow camera or photo access." });
                      });
                    }}
                  />
                )}
              </AppCard>
            )}

            <AppCard padding={16} gap={12} radius="large" elevation="subtle">
              <AppText variant="heading3" accessibilityRole="header">
                Helpful photo tips
              </AppText>
              <View style={styles.tipsList}>
                {photoTips.map(({ text, icon: TipIcon }) => (
                  <View key={text} style={styles.tipRow}>
                    <View style={[styles.tipIcon, { backgroundColor: colors.background, borderColor: colors.border }]} aria-hidden>
                      <TipIcon size={16} color={colors.primary} />
                    </View>
                    <AppText variant="bodySmall" color="textSecondary" style={styles.tipText}>
                      {text}
                    </AppText>
                  </View>
                ))}
              </View>
            </AppCard>
          </View>
        </ScrollView>
      </SafeAreaView>

      <SafeAreaView edges={["bottom", "left", "right"]} style={{ backgroundColor: colors.surface }}>
        <HomeTabBar activeTab="scan" onSelect={selectDestination} />
      </SafeAreaView>
    </AppScreen>
  );
}

const cornerSize = 18;
const cornerInset = spacing[12];

const styles = StyleSheet.create({
  frame: { flex: 1 },
  scrollContent: { paddingTop: spacing[12], paddingBottom: spacing[24] },
  content: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    gap: spacing[20],
  },
  header: { gap: spacing[8] },
  brand: { flexDirection: "row", alignItems: "center", gap: spacing[4] },
  emblemFrame: { width: spacing[24], height: spacing[24], overflow: "hidden", alignItems: "center", justifyContent: "center" },
  emblem: { width: "100%", height: "100%" },
  darkEmblem: { transform: [{ scale: 1.8 }] },
  wordmark: { width: 88, height: 18, flexShrink: 1 },
  copy: { gap: spacing[4] },
  title: { letterSpacing: -0.9 },
  viewfinder: {
    position: "relative",
    borderRadius: radii.large,
    borderWidth: 1,
    paddingHorizontal: spacing[20],
    paddingVertical: spacing[32],
    alignItems: "center",
    gap: spacing[16],
  },
  corner: {
    position: "absolute",
    width: cornerSize,
    height: cornerSize,
  },
  cornerTopLeft: { top: cornerInset, left: cornerInset, borderTopWidth: 2.5, borderLeftWidth: 2.5, borderTopLeftRadius: radii.small },
  cornerTopRight: { top: cornerInset, right: cornerInset, borderTopWidth: 2.5, borderRightWidth: 2.5, borderTopRightRadius: radii.small },
  cornerBottomLeft: { bottom: cornerInset, left: cornerInset, borderBottomWidth: 2.5, borderLeftWidth: 2.5, borderBottomLeftRadius: radii.small },
  cornerBottomRight: { bottom: cornerInset, right: cornerInset, borderBottomWidth: 2.5, borderRightWidth: 2.5, borderBottomRightRadius: radii.small },
  scannerCircle: {
    width: spacing[64],
    height: spacing[64],
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  introCopy: { gap: spacing[4], maxWidth: 280 },
  actions: { gap: spacing[12] },
  previewTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  previewImage: {
    width: "100%",
    aspectRatio: 1.35,
    maxHeight: 280,
    borderRadius: radii.large,
  },
  replaceRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing[8],
  },
  replaceBtn: {
    flex: 1,
    minWidth: 132,
  },
  tipsList: { gap: spacing[12] },
  tipRow: { flexDirection: "row", alignItems: "center", gap: spacing[12] },
  tipIcon: {
    width: spacing[32],
    height: spacing[32],
    borderRadius: radii.medium,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  tipText: { flex: 1, minWidth: 0 },
});
