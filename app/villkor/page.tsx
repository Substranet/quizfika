import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";
import { termsDocument, updatedLabel } from "@/lib/legal-copy";
import { legal } from "@/lib/legal";
import { pageTitle, siteLocale } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Användarvillkor", "Terms of use") };

export default function Page() {
  const locale = siteLocale();
  const doc = termsDocument(locale);
  return (
    <LegalDocument
      title={doc.title}
      updated={updatedLabel(locale)}
      version={legal.termsVersion}
      intro={doc.intro}
      sections={doc.sections}
    />
  );
}
