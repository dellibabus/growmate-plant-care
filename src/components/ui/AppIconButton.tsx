import { ActivityIndicator } from "react-native";
import type { AppIcon } from "@/components/types";
import { ButtonSurface, type ButtonControlProps } from "./internal/ButtonSurface";

export type AppIconButtonProps = ButtonControlProps & {
  icon: AppIcon;
  accessibilityLabel: string;
};

export function AppIconButton({ icon: Icon, variant = "ghost", loading, ...props }: AppIconButtonProps) {
  return (
    <ButtonSurface
      {...props}
      variant={variant}
      loading={loading}
      iconOnly
      renderContent={(_, color, size) => loading
        ? <ActivityIndicator size="small" color={color} aria-hidden />
        : <Icon color={color} size={size} aria-hidden />}
    />
  );
}
