import { useFocusEffect, useRouter, useSitemap } from "expo-router";
import { useCallback, useRef, useState } from "react";

import { SPLASH_DEMO_MS, SplashScreen } from "@/features/splash/SplashScreen";
import { findOnboardingEntry } from "@/features/splash/find-onboarding-entry";

export default function IndexRoute() {
  const router = useRouter();
  const sitemap = useSitemap();
  const onboardingEntry = findOnboardingEntry(sitemap);
  const [ready, setReady] = useState(false);
  const [finished, setFinished] = useState(false);
  const replaced = useRef(false);
  const markReady = useCallback(() => setReady(true), []);

  useFocusEffect(useCallback(() => {
    if (!ready) return;

    if (finished) {
      if (onboardingEntry && !replaced.current) {
        replaced.current = true;
        router.replace(onboardingEntry);
      }
      return;
    }

    const timer = setTimeout(() => setFinished(true), SPLASH_DEMO_MS);
    return () => clearTimeout(timer);
  }, [ready, finished, onboardingEntry, router]));

  return <SplashScreen ready={ready} finished={finished} onReady={markReady} />;
}
