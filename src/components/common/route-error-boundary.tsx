import type { ErrorBoundaryProps } from "expo-router";
import { StyleSheet } from "react-native";
import { AppScreen } from "@/components/layout/AppScreen";
import { spacing } from "@/theme/spacing";
import { AppErrorState } from "./AppErrorState";

export function RouteErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <AppScreen contentStyle={styles.content}>
      <AppErrorState
        message="GrowMate couldn’t load this page."
        action={{ label: "Try again", onPress: () => void retry() }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({ content: { justifyContent: "center", paddingVertical: spacing[24] } });
