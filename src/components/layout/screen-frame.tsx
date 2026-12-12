import type { PropsWithChildren } from "react";
import { Platform, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useResolvedTheme } from "@/theme/theme-provider";

export function ScreenFrame({ children }: PropsWithChildren) {
  const { colors } = useResolvedTheme();
  const style = { flex: 1, backgroundColor: colors.background };

  if (Platform.OS === "web") {
    return (
      <View className="screen-safe-area" style={style}>
        {children}
      </View>
    );
  }

  return <SafeAreaView style={style}>{children}</SafeAreaView>;
}
