import type { PropsWithChildren, ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewProps, type StyleProp, type ViewStyle } from "react-native";
import { layout } from "@/theme/spacing";
import { ScreenFrame } from "./screen-frame";

type ScreenScrollOptions = Omit<ScrollViewProps, "children" | "contentContainerStyle">;

export type AppScreenProps = PropsWithChildren<{
  safeArea?: boolean;
  background?: "background" | "surface";
  padded?: boolean;
  keyboardAware?: boolean;
  keyboardVerticalOffset?: number;
  header?: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
} & ({ scrollable: true; scrollProps?: ScreenScrollOptions } | { scrollable?: false; scrollProps?: never })>;

export function AppScreen({
  children, safeArea, background, padded = true, scrollable, scrollProps,
  keyboardAware = false, keyboardVerticalOffset = 0, header, style, contentStyle,
}: AppScreenProps) {
  const padding = padded && styles.padding;
  const content = scrollable ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      {...scrollProps}
      style={[styles.fill, scrollProps?.style]}
      contentContainerStyle={[styles.scrollContent, padding, contentStyle]}
    >
      {children}
    </ScrollView>
  ) : <View style={[styles.fill, padding, contentStyle]}>{children}</View>;

  return (
    <ScreenFrame safeArea={safeArea} background={background} style={style}>
      {header}
      {keyboardAware ? (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={keyboardVerticalOffset} style={styles.fill}>
          {content}
        </KeyboardAvoidingView>
      ) : content}
    </ScreenFrame>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  padding: { paddingHorizontal: layout.screenPaddingHorizontal },
});
