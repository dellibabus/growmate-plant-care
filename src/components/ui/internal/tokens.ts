import type { ComponentSize, FeedbackStatus, TextColor } from "@/components/types";
import { layout, spacing } from "@/theme/spacing";

export const feedbackTextColors = {
  neutral: "textSecondary",
  info: "primary",
  success: "successText",
  warning: "warningText",
  error: "errorText",
} as const satisfies Record<FeedbackStatus, TextColor>;

export const controlSizes = {
  small: { minHeight: layout.minTouchTarget, padding: spacing[12], icon: spacing[16] },
  medium: { minHeight: layout.minTouchTarget + spacing[4], padding: spacing[16], icon: spacing[20] },
  large: { minHeight: layout.minTouchTarget + spacing[8], padding: spacing[20], icon: spacing[24] },
} as const satisfies Record<ComponentSize, { minHeight: number; padding: number; icon: number }>;
