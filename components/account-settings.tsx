"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { ConfirmDialog } from "@/components/live/confirm-dialog";
import { useApp } from "@/components/providers";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import { ApiError, api } from "@/lib/client-api";
import { formatWhen } from "@/lib/format";
import { errorText } from "@/lib/messages";

type Consents = {
  ageConfirmedAt: string | null;
  termsAcceptedAt: string | null;
  termsVersion: string | null;
  privacyAckAt: string | null;
  privacyVersion: string | null;
};

export function AccountSettings() {
  const { messages: t, locale, user, authReady, refreshUser } = useApp();
  const router = useRouter();
  const [consents, setConsents] = useState<Consents | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!authReady || !user || user.isGuest) return;
    let ignore = false;
    api<{ consents: Consents }>("/api/account")
      .then((data) => {
        if (ignore) return;
        setConsents(data.consents);
      })
      .catch((caught) => {
        if (!ignore) setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      })
      .finally(() => {
        if (!ignore) setLoaded(true);
      });
    return () => {
      ignore = true;
    };
  }, [authReady, user]);

  async function download() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/account/export");
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new ApiError(data.error || "REQUEST_FAILED");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "quizfika-mina-uppgifter.json";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
    } finally {
      setBusy(false);
    }
  }

  async function removeAccount() {
    setBusy(true);
    setError(null);
    try {
      await api("/api/account", { method: "DELETE", body: JSON.stringify({ confirm: true }) });
      await refreshUser();
      router.push("/");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      setBusy(false);
      setConfirmDelete(false);
    }
  }

  const waiting = authReady && Boolean(user && !user.isGuest) && !loaded;
  if (!authReady || waiting) {
    return <p className="px-4 py-16 text-center text-muted">{t.loading}</p>;
  }

  if (!user || user.isGuest) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <div className="show-panel p-6">
          <h1 className="font-serif text-4xl uppercase">{t.account.settingsTitle}</h1>
          <p className="mt-3 text-muted">{t.account.needAccount}</p>
          <Link
            href="/skapa-konto?next=/mitt-konto"
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-deep px-5 font-bold text-[#1c1404]"
          >
            {t.signUp}
          </Link>
        </div>
      </div>
    );
  }

  const when = (value: string | null) => (value ? formatWhen(value, locale) : t.account.notYet);

  return (
    <div className="mx-auto grid max-w-3xl gap-6 px-4 py-8 sm:py-12">
      <MarqueeFrame>
        <div className="px-5 py-7 sm:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--gold)]">{user.name}</p>
          <h1 className="mt-2 font-serif text-4xl uppercase sm:text-5xl">{t.account.settingsTitle}</h1>
          <p className="mt-3 text-muted">{t.account.settingsLead}</p>
          {user.email ? <p className="mt-2 text-sm font-semibold">{user.email}</p> : null}
        </div>
      </MarqueeFrame>

      <section className="show-panel p-5 sm:p-6" aria-labelledby="consents-heading">
        <h2 id="consents-heading" className="font-serif text-2xl uppercase">{t.account.consentsTitle}</h2>
        <dl className="mt-4 grid gap-3 text-sm">
          <div>
            <dt className="font-bold">{t.account.termsAccepted}</dt>
            <dd className="text-muted">
              {when(consents?.termsAcceptedAt ?? null)}
              {consents?.termsVersion ? ` · ${t.account.version} ${consents.termsVersion}` : ""}
            </dd>
          </div>
          <div>
            <dt className="font-bold">{t.account.privacyAccepted}</dt>
            <dd className="text-muted">
              {when(consents?.privacyAckAt ?? null)}
              {consents?.privacyVersion ? ` · ${t.account.version} ${consents.privacyVersion}` : ""}
            </dd>
          </div>
        </dl>
      </section>

      <section className="show-panel p-5 sm:p-6" aria-labelledby="export-heading">
        <h2 id="export-heading" className="font-serif text-2xl uppercase">{t.account.exportTitle}</h2>
        <p className="mt-2 text-sm text-muted">{t.account.exportBody}</p>
        <button
          type="button"
          disabled={busy}
          onClick={() => void download()}
          className="mt-4 inline-flex min-h-12 items-center rounded-full border border-line px-5 font-bold disabled:opacity-60"
        >
          {t.account.exportButton}
        </button>
      </section>

      <section className="show-panel p-5 sm:p-6" aria-labelledby="delete-heading">
        <h2 id="delete-heading" className="font-serif text-2xl uppercase">{t.account.deleteTitle}</h2>
        <p className="mt-2 text-sm text-muted">{t.account.deleteBody}</p>
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirmDelete(true)}
          className="mt-4 inline-flex min-h-12 items-center rounded-full bg-badbg px-5 font-bold text-bad disabled:opacity-60"
        >
          {t.account.deleteButton}
        </button>
      </section>

      {error ? <Alert>{errorText(t, error)}</Alert> : null}

      {confirmDelete ? (
        <ConfirmDialog
          title={t.account.deleteConfirmTitle}
          body={t.account.deleteConfirmBody}
          confirmLabel={t.account.deleteConfirm}
          cancelLabel={t.live.cancel}
          busy={busy}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => void removeAccount()}
        />
      ) : null}
    </div>
  );
}
