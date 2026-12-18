import { LegalPageLayout } from "@/features/legal/components/LegalPageLayout";
import { termsOfServiceDocument } from "@/features/legal/data/terms-of-service";

export function TermsOfServiceScreen() {
  return <LegalPageLayout document={termsOfServiceDocument} />;
}
