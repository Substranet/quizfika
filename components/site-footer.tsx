"use client";

import Link from "next/link";
import { openCookieSettings } from "@/components/cookie-banner";
import { useApp } from "@/components/providers";
import { legal } from "@/lib/legal";
import { siteLocale } from "@/lib/site";

export function SiteFooter() {
  const { messages: t } = useApp();
  const swedish = siteLocale() === "sv";
  const links = [
    { href: "/villkor", label: t.footerTerms },
    { href: "/integritetspolicy", label: t.footerPrivacy },
    { href: "/cookies", label: t.footerCookies },
    { href: "/om", label: t.footerAbout },
  ];
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 py-8 text-sm text-muted">
      <nav aria-label={t.footerLegal} className="flex flex-wrap gap-x-4 gap-y-2">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="font-semibold text-ink underline decoration-[var(--gold)] underline-offset-4">
            {link.label}
          </Link>
        ))}
        <button
          type="button"
          className="font-semibold text-ink underline decoration-[var(--gold)] underline-offset-4"
          onClick={() => openCookieSettings()}
        >
          {t.cookies.reopen}
        </button>
      </nav>
      <p className="mt-4">{t.footer}</p>
      <p className="mt-2">
        Quizfika · {legal.controllerName}
        {legal.city ? ` · ${legal.city}` : ""}
      </p>
      {swedish ? null : (
        <p className="mt-2">
          <a
            className="font-semibold text-ink underline decoration-caramel underline-offset-4"
            href="https://opentdb.com"
            rel="noreferrer"
          >
            {t.attribution}
          </a>
        </p>
      )}
    </footer>
  );
}
