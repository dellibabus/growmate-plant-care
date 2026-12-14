import AsyncStorage from "@react-native-async-storage/async-storage";

const completionKey = "growmate-onboarding-completed";

export async function readOnboardingCompletion(): Promise<boolean> {
  return (await AsyncStorage.getItem(completionKey)) === "true";
}

export function saveOnboardingCompletion(): Promise<void> {
  return AsyncStorage.setItem(completionKey, "true");
}
