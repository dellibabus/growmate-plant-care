import { useState } from "react";
import UserRound from "lucide-react-native/icons/user-round";
import { Image, StyleSheet, View, type ImageSourcePropType, type ImageURISource, type ViewProps } from "react-native";
import type { ComponentSize } from "@/components/types";
import { radii } from "@/theme/radius";
import { spacing } from "@/theme/spacing";
import { useResolvedTheme } from "@/theme/theme-provider";
import { AppText } from "./AppText";

export type AppAvatarProps = Omit<ViewProps, "children"> & {
  source?: ImageSourcePropType;
  name?: string;
  initials?: string;
  size?: ComponentSize;
};

const dimensions = { small: spacing[32], medium: spacing[48], large: spacing[64] } as const;

function initialsFrom(name?: string) {
  const words = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  const parts = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return parts.map((word) => Array.from(word)[0]).join("").toLocaleUpperCase();
}

function sourceKey(source: ImageSourcePropType): string {
  if (typeof source === "number") return String(source);
  return Array.isArray(source)
    ? JSON.stringify(source.map(({ uri }) => uri))
    : ((source as ImageURISource).uri ?? "");
}

function AvatarImage({ source }: { source: ImageSourcePropType }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <Image source={source} style={styles.image} resizeMode="cover" aria-hidden onError={() => setFailed(true)} />;
}

export function AppAvatar({ source, name, initials, size = "medium", accessibilityLabel, style, ...props }: AppAvatarProps) {
  const { colors } = useResolvedTheme();
  const dimension = dimensions[size];
  const fallback = initials?.trim() || initialsFrom(name);
  const label = accessibilityLabel ?? (name?.trim() || fallback || undefined);

  return (
    <View
      {...props}
      accessible={!!label}
      accessibilityRole={label ? "image" : undefined}
      accessibilityLabel={label}
      aria-hidden={!label}
      style={[styles.avatar, { width: dimension, height: dimension, backgroundColor: colors.surface, borderColor: colors.border }, style]}
    >
      {fallback ? <AppText variant={size === "small" ? "caption" : "label"} color="primary" numberOfLines={1} aria-hidden>{fallback}</AppText>
        : <UserRound size={dimension / 2} color={colors.primary} aria-hidden />}
      {source != null && <AvatarImage key={sourceKey(source)} source={source} />}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: radii.pill, borderWidth: 1 },
  image: { ...StyleSheet.absoluteFill, width: "100%", height: "100%" },
});
