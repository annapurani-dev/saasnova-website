import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { TERMS_OF_USE } from "@/lib/legalContent";

export const metadata: Metadata = {
  title: `${TERMS_OF_USE.title} | SaaSNova`,
  description: TERMS_OF_USE.metaDescription,
};

export default function TermsPage() {
  return <LegalPage doc={TERMS_OF_USE} />;
}
