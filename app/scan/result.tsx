import { Redirect, Stack, useLocalSearchParams } from "expo-router";

import { getPendingScanPhoto } from "@/features/plant-scanner/scanner-service";
import { ScanResultScreen } from "@/features/plant-scanner/screens/ScanResultScreen";
import { useAuthStore } from "@/store/auth";

export default function ScanResultRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.currentUser);
  const { scanId } = useLocalSearchParams<{ scanId?: string }>();

  if (!isAuthenticated || !currentUser) {
    return <Redirect href="/login" />;
  }

  const photoUri = getPendingScanPhoto(scanId);

  return (
    <>
      <Stack.Screen options={{ animation: "none" }} />
      <ScanResultScreen key={`${currentUser.id}:${scanId ?? "missing"}`} userId={currentUser.id} scanId={scanId} photoUri={photoUri} />
    </>
  );
}
