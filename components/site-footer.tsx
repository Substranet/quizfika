"use client";

import { useApp } from "@/components/providers";
import { siteLocale } from "@/lib/site";

export function SiteFooter() {
  const { messages: t } = useApp();
  const swedish = siteLocale() === "sv";
  return (
    <footer className="mx-auto w-full max-w-5xl px-4 py-8 text-sm text-muted">
      <p>{t.footer}</p>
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
