import { Check, LogOut } from "lucide-react-native";
import { StyleSheet, View } from "react-native";

import { AppButton, AppDivider, AppModal, AppText } from "@/components";
import type { AuthUser } from "@/features/authentication/types";
import type { FutureDestination } from "@/features/home/components/HomeActions";
import { CareTaskList } from "@/features/home/components/TodayCare";
import { usePreferences } from "@/store/preferences";
import { spacing } from "@/theme/spacing";
import type { ThemePreference } from "@/theme/theme";

type HomeUtilityDialogId = FutureDestination | "notifications" | "profile";
export type HomeDialogId = HomeUtilityDialogId | "care";

// Keep unavailable destinations out of the router until their screens exist.
const placeholders = {
  add: { title: "Add a plant", description: "Adding plants will be available in a future update." },
  scan: { title: "Scan a plant", description: "Plant scanning will be available in a future update." },
  explore: { title: "Explore plants", description: "The plant library will be available in a future update." },
  notifications: { title: "Notifications", description: "Notification history will be available in a future update. You can see care reminders under Today's care." },
} as const;

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const satisfies readonly { value: ThemePreference; label: string }[];

type Props = {
  dialog: HomeDialogId;
  user: AuthUser;
  completedIds: ReadonlySet<string>;
  onComplete: (id: string) => void;
  onClose: () => void;
  onLogout: () => void;
};

export function HomeDialog({ dialog, completedIds, onComplete, ...props }: Props) {
  if (dialog === "care") {
    return (
      <AppModal visible onClose={props.onClose} animationType="none" keyboardAware={false} title="Today's care">
        <CareTaskList completedIds={completedIds} onComplete={onComplete} />
      </AppModal>
    );
  }

  return <HomeUtilityDialog dialog={dialog} {...props} />;
}

type UtilityDialogProps = Pick<Props, "user" | "onClose" | "onLogout"> & { dialog: HomeUtilityDialogId };

export function HomeUtilityDialog({ dialog, user, onClose, onLogout }: UtilityDialogProps) {
  const modalProps = { visible: true, onClose, animationType: "none", keyboardAware: false } as const;

  if (dialog === "profile") {
    return (
      <AppModal {...modalProps} title="Account">
        <AccountControls user={user} onLogout={onLogout} />
      </AppModal>
    );
  }

  return <AppModal {...modalProps} {...placeholders[dialog]} />;
}

function AccountControls({ user, onLogout }: Pick<Props, "user" | "onLogout">) {
  const preference = usePreferences((state) => state.themePreference);
  const setTheme = usePreferences((state) => state.setThemePreference);

  return (
    <>
      <View>
        <AppText weight={700}>{user.name}</AppText>
        <AppText variant="bodySmall" color="textSecondary">{user.email}</AppText>
      </View>
      <AppDivider />
      <AppText weight={600} accessibilityRole="header">Appearance</AppText>
      <View style={styles.themes}>
        {themes.map(({ value, label }) => (
          <AppButton
            key={value}
            size="small"
            label={label}
            variant={value === preference ? "primary" : "secondary"}
            leadingIcon={value === preference ? Check : undefined}
            accessibilityState={{ selected: value === preference }}
            aria-selected={value === preference}
            onPress={() => setTheme(value)}
          />
        ))}
      </View>
      <AppDivider />
      <AppButton label="Log out" leadingIcon={LogOut} variant="outline" fullWidth onPress={onLogout} />
    </>
  );
}

const styles = StyleSheet.create({
  themes: { flexDirection: "row", flexWrap: "wrap", gap: spacing[8] },
});
