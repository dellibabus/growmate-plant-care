import { Stack } from "expo-router";

import { PrivacyPolicyScreen } from "@/features/legal/screens/PrivacyPolicyScreen";

export default function PrivacyPolicyRoute() {
  return (
    <>
      <Stack.Screen options={{ animation: "none" }} />
      <PrivacyPolicyScreen />
    </>
  );
}
