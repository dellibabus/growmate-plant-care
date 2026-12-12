import type { ViewStyle } from "react-native";

type ShadowLevel = "none" | "subtle" | "raised";
export type ThemeShadows = Readonly<Record<ShadowLevel, Pick<ViewStyle, "boxShadow">>>;

export const shadows = {
  light: {
    none: { boxShadow: "none" },
    subtle: { boxShadow: "0px 1px 3px rgba(30, 48, 37, 0.10)" },
    raised: { boxShadow: "0px 4px 12px rgba(30, 48, 37, 0.14)" },
  },
  dark: {
    none: { boxShadow: "none" },
    subtle: { boxShadow: "0px 1px 3px rgba(0, 0, 0, 0.24)" },
    raised: { boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.36)" },
  },
} as const satisfies Record<"light" | "dark", ThemeShadows>;
