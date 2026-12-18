import { useRouter } from "expo-router";
import Plus from "lucide-react-native/icons/plus";
import RefreshCw from "lucide-react-native/icons/refresh-cw";
import ScanLine from "lucide-react-native/icons/scan-line";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

import { AppButton, AppCard, AppEmptyState, AppErrorState, AppHeader, AppScreen, AppText } from "@/components";
import { ScanResultSections } from "@/features/plant-scanner/components/ScanResultSections";
import {
  clearPendingScanSession,
  requestPlantScanAnalysis,
} from "@/features/plant-scanner/scanner-service";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

type Props = {
  userId: string;
  scanId?: string;
  photoUri?: string;
};

export function ScanResultScreen({ userId, scanId, photoUri }: Props) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const [imageError, setImageError] = useState(false);

  function goToScanner(clearSession = false) {
    if (clearSession) clearPendingScanSession(scanId);
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/scan");
  }

  if (!photoUri || imageError) {
    return (
      <AppScreen
        contentStyle={styles.emptyContainer}
        header={
          <AppHeader
            title="Scan Result"
            subtitle="Your plant analysis"
            backLabel="Back to Scanner"
            onBack={() => goToScanner(true)}
            style={styles.header}
          />
        }
      >
        <AppEmptyState
          icon={ScanLine}
          title={imageError ? "Photo could not be displayed" : "No scanned photo found"}
          message="Take or choose a plant photo in the Plant Scanner to view a result."
          action={{
            label: "Back to Scanner",
            onPress: () => goToScanner(true),
            useNativePressableStyle: true,
          }}
        />
      </AppScreen>
    );
  }

  const analysis = requestPlantScanAnalysis(photoUri);

  return (
    <AppScreen
      scrollable
      padded={false}
      contentStyle={styles.content}
      scrollProps={{
        contentInsetAdjustmentBehavior: "never",
        automaticallyAdjustContentInsets: false,
        showsVerticalScrollIndicator: false,
      }}
      header={
        <AppHeader
          title="Scan Result"
          subtitle="Your plant analysis"
          backLabel="Back to Scanner"
          onBack={() => goToScanner(false)}
          style={styles.header}
        />
      }
    >
      <AppCard padding={16} gap={12} radius="large" elevation="subtle">
        <Image
          key={photoUri}
          source={{ uri: photoUri }}
          resizeMode="cover"
          resizeMethod="resize"
          accessible
          accessibilityRole="image"
          accessibilityLabel="Scanned plant photo"
          style={[styles.photo, { backgroundColor: colors.background }]}
          onError={() => setImageError(true)}
        />
        <AppButton
          useNativePressableStyle
          fullWidth
          size="medium"
          variant="outline"
          label="Retake Scan"
          leadingIcon={RefreshCw}
          onPress={() => goToScanner(true)}
        />
      </AppCard>

      {analysis.status === "unavailable" ? (
        <AppCard padding={20} gap={16} radius="large" elevation="subtle">
          <View style={[styles.statusBadge, { backgroundColor: `${colors.primaryLight}33` }]} aria-hidden>
            <ScanLine size={spacing[24]} color={colors.primary} />
          </View>
          <View style={styles.statusCopy}>
            <AppText variant="heading2" accessibilityRole="header">
              {analysis.title}
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              {analysis.message}
            </AppText>
          </View>
          <View style={styles.actions}>
            <AppButton
              useNativePressableStyle
              fullWidth
              size="large"
              variant="primary"
              label="Back to Scanner"
              onPress={() => goToScanner(true)}
            />
            <AppButton
              useNativePressableStyle
              fullWidth
              size="large"
              variant="outline"
              label="Add Plant Manually"
              leadingIcon={Plus}
              onPress={() => router.push("/add-plant")}
            />
          </View>
        </AppCard>
      ) : analysis.status === "error" ? (
        <AppCard padding={20} radius="large" elevation="subtle">
          <AppErrorState
            title={analysis.title}
            message={analysis.message}
            action={{
              label: "Back to Scanner",
              onPress: () => goToScanner(true),
              useNativePressableStyle: true,
            }}
          />
        </AppCard>
      ) : (
        <ScanResultSections userId={userId} photoUri={photoUri} data={analysis.data} />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center" },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
  },
  content: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[32],
    gap: spacing[16],
  },
  photo: {
    width: "100%",
    aspectRatio: 1.35,
    maxHeight: 280,
    borderRadius: radii.large,
  },
  statusBadge: {
    width: spacing[48],
    height: spacing[48],
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  statusCopy: { gap: spacing[8] },
  actions: { gap: spacing[12] },
});
