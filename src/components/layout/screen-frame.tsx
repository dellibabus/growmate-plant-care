import type { PropsWithChildren } from "react";
import { Platform, StyleSheet, View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useResolvedTheme } from "@/theme/theme-provider";

type ScreenFrameProps = PropsWithChildren<Pick<ViewProps, "style"> & {
  safeArea?: boolean;
  background?: "background" | "surface" | "transparent";
  passThrough?: boolean;
}>;

export function ScreenFrame({ children, style, safeArea = true, background = "background", passThrough }: ScreenFrameProps) {
  const { colors } = useResolvedTheme();
  const frameStyle = [
    styles.frame,
    passThrough && styles.passThrough,
    { backgroundColor: background === "transparent" ? background : colors[background] },
    style,
  ];

  if (!safeArea || Platform.OS === "web") {
    return (
      <View className={safeArea ? "screen-safe-area" : undefined} style={frameStyle}>
        {children}
      </View>
    );
  }

  return <SafeAreaView style={frameStyle}>{children}</SafeAreaView>;
}

const styles = StyleSheet.create({
  frame: { flex: 1 },
  passThrough: { pointerEvents: "box-none" },
});
