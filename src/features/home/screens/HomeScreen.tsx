import { useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppScreen, AppText } from "@/components";
import type { AuthUser } from "@/features/authentication/types";
import { careScheduleTasks, tasksForDay, type CareScheduleTask } from "@/features/garden/data/care-schedule";
import { useGardenCollection } from "@/features/garden/use-garden-collection";
import { GardenOverview } from "@/features/home/components/GardenOverview";
import { GardenPreview, GardeningTip } from "@/features/home/components/GardenPreview";
import { HomeTabBar, QuickActions, type HomeDestination } from "@/features/home/components/HomeActions";
import { HomeUtilityDialog, type HomeUtilityDialogId } from "@/features/home/components/HomeDialog";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { TodayCare } from "@/features/home/components/TodayCare";
import { gardenPreview } from "@/features/home/data/home-mock-data";
import { buildNotifications } from "@/features/notifications/notifications-data";
import { completeGardenCare } from "@/store/garden";
import { usePreferences } from "@/store/preferences";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function HomeScreen({ user }: { user: AuthUser }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const { plants, today } = useGardenCollection(user.id);
  const [careError, setCareError] = useState(false);
  const [dialog, setDialog] = useState<HomeUtilityDialogId | null>(null);
  const preferences = usePreferences((s) => s.notifications);
  const inbox = usePreferences((s) => s.notificationInbox[user.id]);
  const hasUnread = buildNotifications({ plants, today, preferences, inbox }).some((item) => !item.read);
  const firstName = user.name.trim().split(/\s+/)[0] || "gardener";
  const healthy = plants.filter((plant) => plant.health === "healthy").length;
  const byId = new Map(plants.map((plant) => [plant.id, plant]));
  const preview = gardenPreview.flatMap((seed) => {
    const plant = byId.get(seed.id);
    return plant ? [plant] : [];
  });
  const tasks = tasksForDay(careScheduleTasks(plants, today), today, today).filter((task) => task.status !== "upcoming");

  function completeTask({ plant, taskKey }: CareScheduleTask) {
    if (!taskKey) return;
    setCareError(false);
    void completeGardenCare(user.id, plant.id, taskKey).catch(() => setCareError(true));
  }

  function selectDestination(destination: HomeDestination) {
    if (destination === "home") {
      scroll.current?.scrollTo({ y: 0, animated: false });
    } else if (destination === "garden") {
      router.navigate("/garden");
    } else if (destination === "scan") {
      router.navigate("/scan");
    } else if (destination === "explore") {
      router.navigate("/explore");
    } else if (destination === "profile") {
      router.navigate("/profile");
    } else {
      setDialog(destination);
    }
  }

  function handleLogout() {
    setDialog(null);
    if (router.canDismiss()) router.dismissAll();
    router.replace("/login");
  }

  return (
    <AppScreen safeArea={false} padded={false}>
      <SafeAreaView edges={["top", "left", "right"]} style={styles.frame}>
        <ScrollView
          ref={scroll}
          style={styles.frame}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="never"
          automaticallyAdjustContentInsets={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <HomeHeader name={firstName} unread={hasUnread} onNotifications={() => router.push("/notifications")} />
            <GardenOverview total={plants.length} healthy={healthy} />
            <TodayCare tasks={tasks} onComplete={completeTask} onViewAll={() => router.push("/care-schedule")} />
            {careError && <AppText variant="bodySmall" color="errorText" accessibilityRole="alert">Couldn’t record care. Please try again.</AppText>}
            <QuickActions onAction={selectDestination} />
            <GardenPreview plants={preview} onViewAll={() => selectDestination("garden")} />
            <GardeningTip />
          </View>
        </ScrollView>
      </SafeAreaView>
      <SafeAreaView edges={["bottom", "left", "right"]} style={{ backgroundColor: colors.surface }}>
        <HomeTabBar onSelect={selectDestination} />
      </SafeAreaView>
      {dialog && (
        <HomeUtilityDialog
          dialog={dialog}
          user={user}
          onClose={() => setDialog(null)}
          onLogout={handleLogout}
        />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1 },
  scrollContent: { paddingTop: spacing[12], paddingBottom: spacing[32] },
  content: {
    width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal, gap: spacing[20],
  },
});
