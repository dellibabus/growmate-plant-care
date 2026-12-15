import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppState } from "react-native";

import { localDateValue } from "@/features/garden/data/plant-care";
import { gardenPlants, loadGarden, useGardenStore } from "@/store/garden";

export function useGardenCollection(userId: string) {
  const garden = useGardenStore((state) => state.gardens[userId]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [today, setToday] = useState(localDateValue);

  useFocusEffect(useCallback(() => {
    let timer: ReturnType<typeof setTimeout>;
    function refreshDay() {
      clearTimeout(timer);
      const now = new Date();
      setToday(localDateValue(now));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(refreshDay, midnight.getTime() - now.getTime());
    }
    refreshDay();
    const subscription = AppState.addEventListener("change", (state) => { if (state === "active") refreshDay(); });
    return () => { clearTimeout(timer); subscription.remove(); };
  }, []));

  useEffect(() => {
    let active = true;
    void loadGarden(userId).catch(() => { if (active) setLoadFailed(true); });
    return () => { active = false; };
  }, [userId]);

  const plants = useMemo(() => gardenPlants(garden, today), [garden, today]);
  return { plants, today, loading: !garden && !loadFailed, loadFailed: !garden && loadFailed };
}
