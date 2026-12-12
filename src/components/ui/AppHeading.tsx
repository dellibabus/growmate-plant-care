import { AppText, type AppTextProps } from "./AppText";

export type AppHeadingProps = Omit<AppTextProps, "variant"> & {
  variant?: "display" | "heading1" | "heading2" | "heading3";
};

export function AppHeading({ variant = "heading1", ...props }: AppHeadingProps) {
  return <AppText accessibilityRole="header" {...props} variant={variant} />;
}
