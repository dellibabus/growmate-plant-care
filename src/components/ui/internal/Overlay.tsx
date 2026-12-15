import { useId, type PropsWithChildren, type ReactNode } from "react";
import X from "lucide-react-native/icons/x";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View, type ModalProps, type StyleProp, type ViewStyle } from "react-native";
import { ScreenFrame } from "@/components/layout/screen-frame";
import type { SpacingSize } from "@/components/types";
import { layout, spacing } from "@/theme/spacing";
import { ThemeScope, useResolvedTheme } from "@/theme/theme-provider";
import { AppCard } from "../AppCard";
import { AppHeading } from "../AppHeading";
import { AppIconButton } from "../AppIconButton";
import { AppText } from "../AppText";

export type OverlayProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  description?: string;
  closeLabel?: string;
  closeOnBackdrop?: boolean;
  showCloseButton?: boolean;
  keyboardAware?: boolean;
  keyboardVerticalOffset?: number;
  animationType?: ModalProps["animationType"];
  onShow?: ModalProps["onShow"];
  onDismiss?: ModalProps["onDismiss"];
  padding?: SpacingSize;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
} & ({ title: string; accessibilityLabel?: string } | { title?: undefined; accessibilityLabel: string })>;

export function Overlay({
  placement, visible, onClose, title, description, accessibilityLabel, closeLabel = "Close",
  closeOnBackdrop = true, showCloseButton = true, keyboardAware = true, keyboardVerticalOffset = 0,
  animationType, onShow, onDismiss, padding = layout.screenPaddingHorizontal, footer, style, children,
}: OverlayProps & { placement: "center" | "bottom" }) {
  const { colors } = useResolvedTheme();
  const titleId = useId();
  const sheet = placement === "bottom";
  const region = [styles.fill, styles.passThrough, sheet ? styles.bottom : styles.center];

  const panel = (
    <AppCard
      border="none"
      radius="container"
      padding={padding}
      gap={12}
      accessibilityViewIsModal
      onAccessibilityEscape={onClose}
      style={[styles.panel, sheet && styles.sheet, style]}
    >
      {(title || showCloseButton) && (
        <View style={styles.header}>
          {title && <AppHeading nativeID={titleId} variant="heading3" style={styles.title}>{title}</AppHeading>}
          {showCloseButton && (
            <AppIconButton icon={X} accessibilityLabel={closeLabel} onPress={onClose} style={styles.close} />
          )}
        </View>
      )}
      <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} keyboardShouldPersistTaps="handled">
        {description && <AppText color="textSecondary">{description}</AppText>}
        {children}
      </ScrollView>
      {footer}
    </AppCard>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType={animationType ?? (sheet ? "slide" : "fade")}
      onRequestClose={onClose}
      onShow={onShow}
      onDismiss={onDismiss}
      accessibilityLabel={accessibilityLabel ?? title}
      aria-labelledby={title && !accessibilityLabel ? titleId : undefined}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <ThemeScope colors={colors} style={styles.fill}>
        <Pressable
          accessible={false}
          aria-hidden
          focusable={false}
          disabled={!closeOnBackdrop}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.onAccent, opacity: 0.55 }]}
        />
        <ScreenFrame background="transparent" passThrough>
          {keyboardAware ? (
            <KeyboardAvoidingView style={region}
              behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={keyboardVerticalOffset}>
              {panel}
            </KeyboardAvoidingView>
          ) : <View style={region}>{panel}</View>}
        </ScreenFrame>
      </ThemeScope>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  passThrough: { pointerEvents: "box-none" },
  center: { justifyContent: "center", padding: spacing[16] },
  bottom: { justifyContent: "flex-end" },
  panel: { alignSelf: "center", width: "100%", maxWidth: layout.formMaxWidth, maxHeight: "100%", flexShrink: 1 },
  sheet: { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  header: { flexDirection: "row", alignItems: "center", gap: spacing[8] },
  title: { flex: 1, minWidth: 0 },
  close: { alignSelf: "center", marginStart: "auto" },
  body: { flexGrow: 0, flexShrink: 1 },
  bodyContent: { gap: spacing[12] },
});
