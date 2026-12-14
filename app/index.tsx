import { useFocusEffect, useRouter, useSitemap } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";

import { readOnboardingCompletion } from "@/features/onboarding/onboarding-storage";
import { SPLASH_DEMO_MS, SplashScreen } from "@/features/splash/SplashScreen";
import { findOnboardingEntry } from "@/features/splash/find-onboarding-entry";
import { useAuthStore } from "@/store/auth";

export default function IndexRoute() {
  const router = useRouter();
  const sitemap = useSitemap();
  const onboardingEntry = findOnboardingEntry(sitemap);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>();
  const [ready, setReady] = useState(false);
  const [finished, setFinished] = useState(false);
  const replaced = useRef(false);
  const markReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    let active = true;
    void readOnboardingCompletion().catch(() => false).then((completed) => {
      if (active) setOnboardingCompleted(completed);
    });
    return () => { active = false; };
  }, []);

  useFocusEffect(useCallback(() => {
    if (!ready) return;

    if (finished) {
      const destination = isAuthenticated ? "/home" : onboardingCompleted ? "/login" : onboardingEntry;
      if ((isAuthenticated || onboardingCompleted !== undefined) && destination && !replaced.current) {
        replaced.current = true;
        router.replace(destination);
      }
      return;
    }

    const timer = setTimeout(() => setFinished(true), SPLASH_DEMO_MS);
    return () => clearTimeout(timer);
  }, [ready, finished, isAuthenticated, onboardingCompleted, onboardingEntry, router]));

  return <SplashScreen ready={ready} finished={finished} onReady={markReady} />;
}
