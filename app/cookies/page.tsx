import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";
import { cookieDocument, cookieRows, storageRows, updatedLabel } from "@/lib/legal-copy";
import { legal } from "@/lib/legal";
import { pageTitle, siteLocale } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Kakor", "Cookies") };

export default function Page() {
  const locale = siteLocale();
  const doc = cookieDocument(locale);
  const swedish = locale === "sv";
  return (
    <LegalDocument
      title={doc.title}
      updated={updatedLabel(locale)}
      version={legal.cookiePolicyVersion}
      intro={doc.intro}
      sections={doc.sections}
      tables={[
        { caption: swedish ? "Kakor" : "Cookies", rows: cookieRows(locale) },
        { caption: swedish ? "Lokal lagring" : "Local storage", rows: storageRows(locale) },
      ]}
    />
  );
}
