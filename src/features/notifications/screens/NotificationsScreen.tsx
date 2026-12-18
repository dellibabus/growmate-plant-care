import { useRouter } from "expo-router";
import Bell from "lucide-react-native/icons/bell";
import Check from "lucide-react-native/icons/check";
import CheckCheck from "lucide-react-native/icons/check-check";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Droplets from "lucide-react-native/icons/droplets";
import Info from "lucide-react-native/icons/info";
import Leaf from "lucide-react-native/icons/leaf";
import Sprout from "lucide-react-native/icons/sprout";
import X from "lucide-react-native/icons/x";
import { useEffect, useMemo, useState } from "react";
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { AppBadge, AppButton, AppCard, AppEmptyState, AppErrorState, AppHeader, AppIconButton, AppLoader, AppScreen, AppText } from "@/components";
import { useGardenCollection } from "@/features/garden/use-garden-collection";
import {
  buildNotifications,
  filterNotifications,
  type AppNotification,
  type NotificationFilter,
} from "@/features/notifications/notifications-data";
import { usePreferences } from "@/store/preferences";
import { radii } from "@/theme/radius";
import { layout, spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";

const filterOptions: readonly { id: NotificationFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "care", label: "Care" },
  { id: "updates", label: "Updates" },
];

function notificationIcon(kind: AppNotification["kind"]) {
  if (kind === "water") return Droplets;
  if (kind === "care") return Sprout;
  if (kind === "garden") return Leaf;
  return Bell;
}

function emptyCopy(filter: NotificationFilter) {
  if (filter === "unread") {
    return {
      title: "You’re all caught up",
      message: "No unread notifications remaining.",
    };
  }
  if (filter === "care") {
    return {
      title: "No care reminders",
      message: "No upcoming or overdue care notifications match your current preferences.",
    };
  }
  if (filter === "updates") {
    return {
      title: "No garden updates",
      message: "Garden status and app updates will appear here when available.",
    };
  }
  return {
    title: "No notifications yet",
    message: "Due care reminders and garden updates will appear here.",
  };
}

function NotificationCard({
  item,
  reduceMotion,
  onOpen,
  onMarkRead,
  onDismiss,
}: {
  item: AppNotification;
  reduceMotion: boolean;
  onOpen: () => void;
  onMarkRead: () => void;
  onDismiss: () => void;
}) {
  const { colors } = useResolvedTheme();
  const Icon = notificationIcon(item.kind);
  const iconColor =
    item.tone === "warning"
      ? colors.warningText
      : item.tone === "success"
        ? colors.successText
        : item.tone === "primary"
          ? colors.primary
          : colors.textSecondary;
  const iconTint =
    item.tone === "warning"
      ? `${colors.accent}32`
      : item.tone === "success"
        ? `${colors.success}22`
        : `${colors.primaryLight}30`;

  return (
    <AppCard
      padding={16}
      gap={12}
      radius="large"
      elevation={item.read ? "none" : "subtle"}
      style={{
        backgroundColor: item.read ? colors.background : colors.surface,
        borderColor: item.read ? colors.border : colors.borderStrong,
      }}
    >
      <Pressable
        cssInterop={false}
        accessibilityRole="button"
        accessibilityLabel={`${item.read ? "Read" : "Unread"} notification: ${item.title}. ${item.description}`}
        accessibilityHint="Opens related plant or schedule"
        onPress={onOpen}
        style={({ pressed }) => [
          styles.cardMain,
          pressed && !reduceMotion && styles.pressed,
        ]}
      >
        <View style={[styles.iconTile, { backgroundColor: iconTint }]} aria-hidden>
          <Icon size={20} color={iconColor} />
        </View>

        <View style={styles.cardCopy}>
          <View style={styles.cardTitleRow}>
            {!item.read && (
              <View style={[styles.unreadDot, { backgroundColor: colors.accent }]} aria-hidden />
            )}
            <AppText
              variant="bodyMedium"
              weight={item.read ? 600 : 700}
              style={styles.cardTitle}
            >
              {item.title}
            </AppText>
          </View>

          <AppText variant="bodySmall" color="textSecondary">
            {item.description}
          </AppText>

          <View style={styles.metaRow}>
            <AppBadge label={item.categoryLabel} status={item.tone === "warning" ? "warning" : item.tone === "success" ? "success" : "neutral"} />
            <AppText variant="caption" color="textSecondary">
              {item.dateLabel}
            </AppText>
          </View>
        </View>

        <ChevronRight size={18} color={colors.textSecondary} style={styles.chevron} aria-hidden />
      </Pressable>

      <View style={[styles.cardActions, { borderTopColor: colors.border }]}>
        {!item.read && (
          <AppButton
            useNativePressableStyle
            size="small"
            variant="ghost"
            label="Mark as read"
            leadingIcon={Check}
            onPress={onMarkRead}
          />
        )}
        <View style={styles.dismissWrap}>
          <AppButton
            useNativePressableStyle
            size="small"
            variant="ghost"
            label="Dismiss"
            leadingIcon={X}
            onPress={onDismiss}
          />
        </View>
      </View>
    </AppCard>
  );
}

export function NotificationsScreen({ userId }: { userId: string }) {
  const router = useRouter();
  const { colors } = useResolvedTheme();
  const { plants, today, loading, loadFailed } = useGardenCollection(userId);
  const preferences = usePreferences((s) => s.notifications);
  const inbox = usePreferences((s) => s.notificationInbox[userId]);
  const markNotificationRead = usePreferences((s) => s.markNotificationRead);
  const markAllNotificationsRead = usePreferences((s) => s.markAllNotificationsRead);
  const dismissNotification = usePreferences((s) => s.dismissNotification);

  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  const notifications = useMemo(
    () => buildNotifications({ plants, today, preferences, inbox }),
    [plants, today, preferences, inbox],
  );
  const unreadIds = useMemo(
    () => notifications.filter((item) => !item.read).map((item) => item.id),
    [notifications],
  );
  const filtered = useMemo(
    () => filterNotifications(notifications, filter),
    [notifications, filter],
  );

  function goBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/home");
  }

  function handleOpen(item: AppNotification) {
    markNotificationRead(userId, item.id);
    router.push(item.destination);
  }

  const empty = emptyCopy(filter);

  return (
    <AppScreen
      scrollable
      padded={false}
      contentStyle={styles.content}
      scrollProps={{
        contentInsetAdjustmentBehavior: "never",
        automaticallyAdjustContentInsets: false,
        showsVerticalScrollIndicator: false,
      }}
      header={
        <AppHeader
          title="Notifications"
          subtitle="Stay updated on your garden."
          backLabel="Back"
          onBack={goBack}
          style={styles.header}
          rightActions={
            unreadIds.length > 0 ? (
              <AppIconButton
                useNativePressableStyle
                icon={CheckCheck}
                accessibilityLabel="Mark all notifications as read"
                onPress={() => markAllNotificationsRead(userId, unreadIds)}
              />
            ) : undefined
          }
        />
      }
    >
      <AppCard padding={12} gap={8} radius="large" style={{ backgroundColor: colors.surface }}>
        <View style={styles.noticeRow}>
          <Info size={16} color={colors.primary} style={styles.noticeIcon} aria-hidden />
          <AppText variant="caption" color="textSecondary" style={styles.noticeCopy}>
            Showing local care schedule alerts and garden status. Device push notifications will become available after notification services are connected.
          </AppText>
        </View>
      </AppCard>

      {loading ? (
        <AppLoader label="Loading notifications" />
      ) : loadFailed ? (
        <AppErrorState
          title="Couldn’t load notifications"
          message="Your garden data couldn’t be loaded. Try returning to Home and opening Notifications again."
          action={{ label: "Back to Home", onPress: () => router.replace("/home"), useNativePressableStyle: true }}
        />
      ) : (
        <>
          <View style={styles.controlsBlock}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
              accessibilityRole="tablist"
              accessibilityLabel="Notification filters"
            >
              {filterOptions.map((option) => {
                const selected = option.id === filter;
                const label =
                  option.id === "unread" && unreadIds.length > 0
                    ? `${option.label} (${unreadIds.length})`
                    : option.label;
                return (
                  <Pressable
                    key={option.id}
                    cssInterop={false}
                    accessibilityRole="tab"
                    accessibilityLabel={label}
                    accessibilityState={{ selected }}
                    aria-selected={selected}
                    onPress={() => setFilter(option.id)}
                    style={({ pressed }) => [
                      styles.filterChip,
                      {
                        backgroundColor: selected ? colors.primary : colors.surface,
                        borderColor: selected ? colors.primary : colors.borderStrong,
                        opacity: pressed && !reduceMotion ? 0.78 : 1,
                      },
                    ]}
                  >
                    <AppText
                      variant="label"
                      weight={selected ? 700 : 600}
                      color={selected ? "onPrimary" : "textPrimary"}
                      numberOfLines={1}
                    >
                      {label}
                    </AppText>
                    {selected && <Check size={14} color={colors.onPrimary} aria-hidden />}
                  </Pressable>
                );
              })}
            </ScrollView>

            {unreadIds.length > 0 && (
              <View style={styles.markAllRow}>
                <AppText variant="caption" color="textSecondary">
                  {unreadIds.length} unread {unreadIds.length === 1 ? "notification" : "notifications"}
                </AppText>
                <AppButton
                  useNativePressableStyle
                  size="small"
                  variant="ghost"
                  label="Mark All as Read"
                  leadingIcon={CheckCheck}
                  onPress={() => markAllNotificationsRead(userId, unreadIds)}
                />
              </View>
            )}
          </View>

          {filtered.length === 0 ? (
            <AppCard padding={24} radius="large" elevation="subtle">
              <AppEmptyState
                icon={Bell}
                title={empty.title}
                message={empty.message}
                action={
                  filter !== "all"
                    ? {
                        label: "View all notifications",
                        variant: "outline",
                        useNativePressableStyle: true,
                        onPress: () => setFilter("all"),
                      }
                    : {
                        label: "Notification preferences",
                        variant: "outline",
                        useNativePressableStyle: true,
                        onPress: () => router.push("/profile"),
                      }
                }
              />
            </AppCard>
          ) : (
            <View style={styles.list}>
              {filtered.map((item) => (
                <NotificationCard
                  key={item.id}
                  item={item}
                  reduceMotion={reduceMotion}
                  onOpen={() => handleOpen(item)}
                  onMarkRead={() => markNotificationRead(userId, item.id)}
                  onDismiss={() => dismissNotification(userId, item.id)}
                />
              ))}
            </View>
          )}
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: { width: "100%", maxWidth: layout.formMaxWidth, alignSelf: "center" },
  content: {
    width: "100%",
    maxWidth: layout.formMaxWidth,
    alignSelf: "center",
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: spacing[8],
    paddingBottom: spacing[32],
    gap: spacing[16],
  },
  noticeRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing[8] },
  noticeIcon: { marginTop: 2 },
  noticeCopy: { flex: 1, minWidth: 0 },
  controlsBlock: { gap: spacing[8] },
  filterRow: { flexDirection: "row", gap: spacing[8], paddingVertical: spacing[4] },
  filterChip: {
    minHeight: layout.minTouchTarget,
    paddingHorizontal: spacing[16],
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[8],
  },
  markAllRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing[8],
  },
  list: { gap: spacing[12] },
  pressed: { opacity: 0.78 },
  cardMain: { flexDirection: "row", alignItems: "flex-start", gap: spacing[12] },
  iconTile: {
    width: spacing[40],
    height: spacing[40],
    borderRadius: radii.medium,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  cardCopy: { flex: 1, minWidth: 0, gap: spacing[4] },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: spacing[8] },
  unreadDot: { width: 8, height: 8, borderRadius: radii.pill, flexShrink: 0 },
  cardTitle: { flex: 1, minWidth: 0 },
  metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: spacing[8], marginTop: spacing[4] },
  chevron: { marginTop: spacing[8], flexShrink: 0 },
  cardActions: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing[8],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: spacing[8],
  },
  dismissWrap: { marginLeft: "auto" },
});
