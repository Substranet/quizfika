"use client";

import { siteLocale } from "@/lib/site";
import { en, sv } from "@/lib/messages";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = siteLocale() === "sv" ? sv : en;
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-4xl" aria-hidden="true">
        ☕
      </p>
      <h1 className="mt-3 font-serif text-4xl">{t.errorTitle}</h1>
      <button type="button" onClick={reset} className="mt-6 min-h-12 rounded-full bg-deep px-5 font-bold text-bg">
        {t.retry}
      </button>
    </div>
  );
}
