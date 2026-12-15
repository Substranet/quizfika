import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";
import { aboutDocument, updatedLabel } from "@/lib/legal-copy";
import { legal } from "@/lib/legal";
import { pageTitle, siteLocale } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Om Quizfika", "About Quizfika") };

export default function Page() {
  const locale = siteLocale();
  const doc = aboutDocument(locale);
  return (
    <LegalDocument
      title={doc.title}
      updated={updatedLabel(locale)}
      version={legal.updatedIso}
      intro={doc.intro}
      sections={doc.sections}
    />
  );
}