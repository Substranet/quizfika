"use client";

import Link from "next/link";
import { useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import { ApiError, api } from "@/lib/client-api";
import { errorText } from "@/lib/messages";

const DISMISS_KEY = "quizfika-terms-later";

export function TermsGate() {
  const { messages: t, user, authReady, refreshUser } = useApp();
  const [hidden, setHidden] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!authReady || !user || user.isGuest || !user.needsTerms || hidden) return null;
  if (typeof window !== "undefined" && window.sessionStorage.getItem(DISMISS_KEY) === "1") return null;

  async function accept(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!ageConfirmed) {
      setError("AGE_REQUIRED");
      return;
    }
    if (!acceptTerms) {
      setError("TERMS_REQUIRED");
      return;
    }
    if (!acceptPrivacy) {
      setError("PRIVACY_REQUIRED");
      return;
    }
    setBusy(true);
    try {
      await api("/api/account/consents", {
        method: "POST",
        body: JSON.stringify({ ageConfirmed, acceptTerms, acceptPrivacy }),
      });
      await refreshUser();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      setBusy(false);
    }
  }

  function later() {
    window.sessionStorage.setItem(DISMISS_KEY, "1");
    setHidden(true);
  }

  const message = error ? errorText(t, error) : null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-black/60 px-3 py-4 sm:place-items-center sm:px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-gate-title"
        className="w-full max-w-lg"
      >
        <MarqueeFrame>
          <form onSubmit={(event) => void accept(event)} className="px-5 py-6 sm:px-6">
            <h2 id="terms-gate-title" className="font-serif text-3xl uppercase leading-tight">
              {t.account.termsGateTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{t.account.termsGateLead}</p>
            <div className="mt-4 grid gap-3">
              <GateBox id="gate-age" checked={ageConfirmed} onChange={setAgeConfirmed}>
                {t.account.ageConfirm}
              </GateBox>
              <GateBox id="gate-terms" checked={acceptTerms} onChange={setAcceptTerms}>
                {t.account.acceptTermsBefore}{" "}
                <Link href="/villkor" className="underline decoration-[var(--gold)] underline-offset-4">
                  {t.account.acceptTermsLink}
                </Link>
              </GateBox>
              <GateBox id="gate-privacy" checked={acceptPrivacy} onChange={setAcceptPrivacy}>
                {t.account.acceptPrivacyBefore}{" "}
                <Link href="/integritetspolicy" className="underline decoration-[var(--gold)] underline-offset-4">
                  {t.account.acceptPrivacyLink}
                </Link>{" "}
                {t.account.acceptPrivacyAfter}
              </GateBox>
            </div>
            {message ? (
              <div className="mt-4">
                <Alert>{message}</Alert>
              </div>
            ) : null}
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={later} className="show-button min-h-12 px-4 text-sm font-bold">
                {t.account.termsGateLater}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="show-button is-selected min-h-12 px-4 text-sm font-bold disabled:opacity-60"
              >
                {busy ? t.loading : t.account.termsGateAccept}
              </button>
            </div>
          </form>
        </MarqueeFrame>
      </div>
    </div>
  );
}

function GateBox({
  id,
  checked,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-line bg-bg/40 px-3 py-3">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-5 w-5 shrink-0 accent-[var(--gold)]"
      />
      <label htmlFor={id} className="text-sm font-semibold leading-relaxed">
        {children}
      </label>
    </div>
  );
}
