import Link from "next/link";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import type { CookieRow, LegalSection } from "@/lib/legal-copy";
import { legal } from "@/lib/legal";
import { siteLocale } from "@/lib/site";

export function LegalDocument({
  title,
  updated,
  version,
  intro,
  sections,
  tables,
}: {
  title: string;
  updated: string;
  version: string;
  intro: string;
  sections: LegalSection[];
  tables?: { caption: string; rows: CookieRow[] }[];
}) {
  const swedish = siteLocale() === "sv";
  const updatedWord = swedish ? "Senast uppdaterad" : "Last updated";
  const headers = swedish
    ? ["Namn", "Kategori", "Syfte", "Livslängd"]
    : ["Name", "Category", "Purpose", "Lifetime"];
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <MarqueeFrame>
        <div className="px-5 py-7 sm:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--gold)]">Quizfika</p>
          <h1 className="mt-2 font-serif text-4xl uppercase leading-none sm:text-5xl">{title}</h1>
          <p className="mt-4 text-sm text-muted">
            {updatedWord} {updated}
            <span aria-hidden="true"> · </span>
            <span className="sr-only">. </span>
            Version {version}
          </p>
        </div>
      </MarqueeFrame>
      <div className="show-panel mt-6 p-5 sm:p-8">
        <p className="text-base leading-relaxed">{intro}</p>
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="mt-8">
            <h2 className="font-serif text-2xl uppercase">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        {tables?.map((table) => (
          <div key={table.caption} className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <caption className="mb-3 text-left font-serif text-2xl uppercase">{table.caption}</caption>
              <thead>
                <tr className="border-b border-line text-muted">
                  <th scope="col" className="py-2 pr-3 font-semibold">{headers[0]}</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">{headers[1]}</th>
                  <th scope="col" className="py-2 pr-3 font-semibold">{headers[2]}</th>
                  <th scope="col" className="py-2 font-semibold">{headers[3]}</th>
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => (
                  <tr key={row.name} className="border-b border-line/70 align-top">
                    <th scope="row" className="py-3 pr-3 font-semibold">{row.name}</th>
                    <td className="py-3 pr-3">{row.category}</td>
                    <td className="py-3 pr-3 text-muted">{row.purpose}</td>
                    <td className="py-3">{row.lifetime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        <p className="mt-8 text-sm text-muted">
          <Link href="/" className="font-semibold text-ink underline decoration-[var(--gold)] underline-offset-4">
            Quizfika
          </Link>
          <span aria-hidden="true"> · </span>
          {legal.controllerName}
        </p>
      </div>
    </article>
  );
}
