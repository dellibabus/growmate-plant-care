import type { LucideIcon } from "lucide-react-native";
import type { ThemeColors } from "@/theme/colors";
import type { spacing } from "@/theme/spacing";
import type { interFamilies, typography } from "@/theme/typography";

export type AppIcon = LucideIcon;
export type ComponentSize = "small" | "medium" | "large";
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type FeedbackStatus = "neutral" | "info" | "success" | "warning" | "error";
export type SpacingSize = 0 | keyof typeof spacing;
export type TextColor = keyof ThemeColors;
export type TextVariant = keyof typeof typography;
export type TextWeight = keyof typeof interFamilies;
