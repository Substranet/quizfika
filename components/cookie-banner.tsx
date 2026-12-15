"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { useApp } from "@/components/providers";
import {
  CONSENT_OPEN_EVENT,
  CONSENT_STORAGE_KEY,
  consentCookieAttribute,
  necessaryOnlyConsent,
  readStoredConsent,
  serializeConsent,
  type StoredConsent,
} from "@/lib/consent";

function persist(consent: StoredConsent) {
  const serialized = serializeConsent(consent);
  const secure = window.location.protocol === "https:";
  document.cookie = consentCookieAttribute(serialized, secure);
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, serialized);
  } catch {
    /* private mode can block storage; the cookie still holds the acknowledgement */
  }
}

function acknowledged(): boolean {
  let localValue: string | null = null;
  try {
    localValue = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    localValue = null;
  }
  return readStoredConsent(document.cookie, localValue) !== null;
}

export function CookieBanner() {
  const { messages: t } = useApp();
  const titleId = useId();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showIfNeeded = () => {
      if (!acknowledged()) setVisible(true);
    };
    const frame = window.requestAnimationFrame(showIfNeeded);
    const open = () => setVisible(true);
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(CONSENT_OPEN_EVENT, open);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-4 sm:pb-4">
      <section
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        className="show-panel mx-auto max-w-3xl p-4 sm:p-5"
      >
        <h2 id={titleId} className="font-serif text-2xl uppercase">
          {t.cookies.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.cookies.body}</p>
        <p className="mt-2 text-sm">
          <Link href="/cookies" className="font-semibold underline decoration-[var(--gold)] underline-offset-4">
            {t.cookies.policy}
          </Link>
        </p>
        <button
          type="button"
          className="show-button is-selected mt-4 min-h-12 w-full px-5 text-sm font-bold sm:w-auto"
          onClick={() => {
            persist(necessaryOnlyConsent());
            setVisible(false);
          }}
        >
          {t.cookies.understand}
        </button>
      </section>
    </div>
  );
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
}
