import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { PRIVACY_POLICY } from "@/lib/legalContent";

export const metadata: Metadata = {
  title: `${PRIVACY_POLICY.title} | SaaSNova`,
  description: PRIVACY_POLICY.metaDescription,
};

export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY_POLICY} />;
}
