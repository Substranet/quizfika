import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";
import { privacyDocument, updatedLabel } from "@/lib/legal-copy";
import { legal } from "@/lib/legal";
import { pageTitle, siteLocale } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Integritetspolicy", "Privacy policy") };

export default function Page() {
  const locale = siteLocale();
  const doc = privacyDocument(locale);
  return (
    <LegalDocument
      title={doc.title}
      updated={updatedLabel(locale)}
      version={legal.privacyVersion}
      intro={doc.intro}
      sections={doc.sections}
    />
  );
}
