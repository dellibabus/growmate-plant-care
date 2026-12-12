import "../global.css";

import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { queryClient } from "@/lib/query-client";
import { hydratePreferences } from "@/store/preferences";
import { ThemeProvider } from "@/theme/theme-provider";
import { interFonts } from "@/theme/typography";

export { RouteErrorBoundary as ErrorBoundary } from "@/components/common/route-error-boundary";

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [preferencesReady, setPreferencesReady] = useState(false);
  const [fontsLoaded, fontError] = useFonts(interFonts);
  const ready = preferencesReady && (fontsLoaded || !!fontError);

  useEffect(() => {
    let active = true;
    void hydratePreferences().finally(() => {
      if (active) setPreferencesReady(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (ready) {
      SplashScreen.hide();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </ThemeProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
