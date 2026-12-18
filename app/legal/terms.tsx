import { Stack } from "expo-router";

import { TermsOfServiceScreen } from "@/features/legal/screens/TermsOfServiceScreen";

export default function TermsOfServiceRoute() {
  return (
    <>
      <Stack.Screen options={{ animation: "none" }} />
      <TermsOfServiceScreen />
    </>
  );
}
