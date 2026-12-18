import { LegalPageLayout } from "@/features/legal/components/LegalPageLayout";
import { privacyPolicyDocument } from "@/features/legal/data/privacy-policy";

export function PrivacyPolicyScreen() {
  return <LegalPageLayout document={privacyPolicyDocument} />;
}
