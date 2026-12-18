import Constants from "expo-constants";
import { useRouter } from "expo-router";
import ArrowUpRight from "lucide-react-native/icons/arrow-up-right";
import { StyleSheet, View } from "react-native";

import { AppBadge, AppButton, AppCard, AppDivider, AppHeader, AppScreen, AppText } from "@/components";
import { APP_NAME, APP_TAGLINE } from "@/constants/app";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export const LEGAL_LAST_UPDATED = "December 18, 2026";

export type LegalSection = {
  id: string;
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
};

export type LegalDocument = {
  title: string;
  subtitle: string;
  lastUpdated: string;
  intro: string;
  sections: readonly LegalSection[];
  siblingLink: {
    label: string;
    href: "/legal/privacy" | "/legal/terms";
  };
};

export function LegalPageLayout({ document }: { document: LegalDocument }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const appVersion = Constants.expoConfig?.version ?? "0.1.0";

  function goBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/login");
  }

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
          title={document.title}
          subtitle={document.subtitle}
          backLabel="Back"
          onBack={goBack}
          style={styles.header}
        />
      }
    >
      <View style={styles.metaBar}>
        <AppText variant="caption" weight={600} color="textSecondary">
          Last updated: {document.lastUpdated}
        </AppText>
        <AppBadge label="Draft for review" status="warning" />
      </View>

      <AppText variant="bodyMedium" color="textPrimary" style={styles.lead}>
        {document.intro}
      </AppText>

      <AppCard padding={12} gap={4} radius="large" style={{ backgroundColor: colors.surface }}>
        <AppText variant="caption" weight={700} color="warningText">
          Pre-release legal notice
        </AppText>
        <AppText variant="caption" color="textSecondary" style={styles.noticeBody}>
          This document is an implementation draft that reflects GrowMate’s current local-first build. Replace all bracketed placeholders and complete qualified legal review before public release or adding backend, analytics, OAuth, cloud storage, AI, or push services.
        </AppText>
      </AppCard>

      <AppDivider />

      <View style={styles.sections}>
        {document.sections.map((section, index) => (
          <View key={section.id} style={styles.sectionBlock}>
            <View style={styles.section}>
              <AppText variant="heading3" accessibilityRole="header">
                {section.heading}
              </AppText>

              {section.paragraphs.map((paragraph) => (
                <AppText key={paragraph} variant="bodyMedium" color="textSecondary" style={styles.paragraph}>
                  {paragraph}
                </AppText>
              ))}

              {section.bullets && section.bullets.length > 0 && (
                <View style={styles.bullets}>
                  {section.bullets.map((bullet) => (
                    <View key={bullet} style={styles.bulletRow}>
                      <View style={[styles.bulletDot, { backgroundColor: colors.primary }]} aria-hidden />
                      <AppText variant="bodySmall" color="textSecondary" style={styles.bulletText}>
                        {bullet}
                      </AppText>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {index < document.sections.length - 1 && <AppDivider />}
          </View>
        ))}
      </View>

      <AppDivider />

      <View style={styles.footer}>
        <AppButton
          useNativePressableStyle
          variant="outline"
          size="medium"
          label={document.siblingLink.label}
          trailingIcon={ArrowUpRight}
          fullWidth
          onPress={() => router.push(document.siblingLink.href)}
        />
        <View style={styles.footerMeta}>
          <AppText variant="caption" weight={700} color="textPrimary" align="center">
            {APP_NAME} · v{appVersion}
          </AppText>
          <AppText variant="caption" color="textSecondary" align="center">
            {APP_TAGLINE}
          </AppText>
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center" },
  content: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[32],
    gap: spacing[16],
  },
  metaBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing[8],
  },
  lead: {
    lineHeight: 24,
  },
  noticeBody: {
    lineHeight: 19,
  },
  sections: {
    gap: spacing[20],
  },
  sectionBlock: {
    gap: spacing[20],
  },
  section: {
    gap: spacing[8],
  },
  paragraph: {
    lineHeight: 23,
  },
  bullets: {
    gap: spacing[8],
    paddingTop: spacing[4],
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing[12],
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
    marginTop: 8,
    flexShrink: 0,
  },
  bulletText: {
    flex: 1,
    minWidth: 0,
    lineHeight: 21,
  },
  footer: {
    gap: spacing[16],
    paddingTop: spacing[4],
  },
  footerMeta: {
    gap: 2,
  },
});
