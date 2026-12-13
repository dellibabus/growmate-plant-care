import { useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppScreen } from "@/components";
import type { AuthUser } from "@/features/authentication/types";
import { GardenOverview } from "@/features/home/components/GardenOverview";
import { GardenPreview, GardeningTip } from "@/features/home/components/GardenPreview";
import { HomeTabBar, QuickActions, type HomeDestination } from "@/features/home/components/HomeActions";
import { HomeDialog, type HomeDialogId } from "@/features/home/components/HomeDialog";
import { HomeHeader } from "@/features/home/components/HomeHeader";
import { TodayCare } from "@/features/home/components/TodayCare";
import { useAuthStore } from "@/store/auth";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

export function HomeScreen({ user }: { user: AuthUser }) {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const { colors } = useResolvedTheme();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [completedIds, setCompletedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [dialog, setDialog] = useState<HomeDialogId | null>(null);
  const [unread, setUnread] = useState(true);
  const firstName = user.name.trim().split(/\s+/)[0] || "gardener";

  function completeTask(id: string) {
    setCompletedIds((current) => current.has(id) ? current : new Set([...current, id]));
  }

  function selectDestination(destination: HomeDestination) {
    if (destination === "home") {
      scroll.current?.scrollTo({ y: 0, animated: false });
    } else if (destination === "garden") {
      router.navigate("/garden");
    } else {
      setDialog(destination);
    }
  }

  function handleLogout() {
    setDialog(null);
    logout();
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
            <HomeHeader name={firstName} unread={unread} onNotifications={() => {
              setUnread(false);
              setDialog("notifications");
            }} />
            <GardenOverview />
            <TodayCare completedIds={completedIds} onComplete={completeTask} onViewAll={() => setDialog("care")} />
            <QuickActions onAction={setDialog} />
            <GardenPreview completedIds={completedIds} onViewAll={() => selectDestination("garden")} />
            <GardeningTip />
          </View>
        </ScrollView>
      </SafeAreaView>
      <SafeAreaView edges={["bottom", "left", "right"]} style={{ backgroundColor: colors.surface }}>
        <HomeTabBar onSelect={selectDestination} />
      </SafeAreaView>
      {dialog && (
        <HomeDialog
          dialog={dialog}
          user={user}
          completedIds={completedIds}
          onComplete={completeTask}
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
