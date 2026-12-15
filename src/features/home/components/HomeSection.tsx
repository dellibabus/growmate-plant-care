import ChevronRight from "lucide-react-native/icons/chevron-right";
import type { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeading, AppText } from "@/components";
import { ButtonSurface } from "@/components/ui/internal/ButtonSurface";
import { layout, spacing } from "@/theme/spacing";

type Props = PropsWithChildren<{ title: string; onViewAll?: () => void }>;

export function HomeSection({ title, onViewAll, children }: Props) {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <AppHeading variant="heading3" style={styles.title}>{title}</AppHeading>
        {onViewAll && (
          <ButtonSurface
            cssInterop={false}
            size="small"
            variant="ghost"
            accessibilityLabel={`View all ${title.toLowerCase()}`}
            onPress={onViewAll}
            style={styles.action}
            renderContent={(tone, color, size) => (
              <>
                <AppText variant="button" color={tone} numberOfLines={1}>View all</AppText>
                {/* <ChevronRight size={size} color={color} aria-hidden /> */}
              </>
            )}
          />
        )}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing[8] },
  header: { flexDirection: "row", alignItems: "center", gap: spacing[8] },
  title: { flex: 1, minWidth: 0, letterSpacing: -0.6 },
  action: {
    flexDirection: "row", flexShrink: 0, alignSelf: "center", alignItems: "center",
    gap: spacing[4], minHeight: layout.minTouchTarget, paddingEnd: 0, paddingStart: spacing[8],
  },
});
