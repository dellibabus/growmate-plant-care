import { Redirect } from "expo-router";

import { PlantScannerScreen } from "@/features/plant-scanner/screens/PlantScannerScreen";
import { useAuthStore } from "@/store/auth";

export default function ScanRoute() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentUser = useAuthStore((s) => s.currentUser);

  if (!isAuthenticated || !currentUser) {
    return <Redirect href="/login" />;
  }

  return <PlantScannerScreen key={currentUser.id} />;
}
