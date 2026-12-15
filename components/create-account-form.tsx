"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import { ApiError, api } from "@/lib/client-api";
import { errorText } from "@/lib/messages";
import { safeNextPath } from "@/lib/safe-next";
import type { PublicUser } from "@/lib/types";

const fieldClass =
  "mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-base font-normal text-ink";

export function CreateAccountForm({ nextPath }: { nextPath: string }) {
  const { messages: t, user, refreshUser } = useApp();
  const router = useRouter();
  const errorId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const message =
    error === "PASSWORD_MISMATCH"
      ? t.passwordMismatch
      : error === "EMAIL"
        ? t.invalidEmail
        : error === "PASSWORD_SHORT"
          ? t.passwordShort
          : error === "NAME_SHORT"
            ? t.nameShort
            : error
              ? errorText(t, error)
              : null;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("NAME_SHORT");
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setError("EMAIL");
      return;
    }
    if (password.length < 8) {
      setError("PASSWORD_SHORT");
      return;
    }
    if (password !== confirm) {
      setError("PASSWORD_MISMATCH");
      return;
    }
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
      await api<{ user: PublicUser }>("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
          ageConfirmed,
          acceptTerms,
          acceptPrivacy,
        }),
      });
      await refreshUser();
      router.push(safeNextPath(nextPath));
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,32rem)] lg:py-14">
      <MarqueeFrame>
        <div className="px-5 py-7 sm:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-[var(--gold)]">{t.kicker}</p>
          <h1 className="mt-2 font-serif text-4xl uppercase leading-[0.95] sm:text-5xl">{t.account.createTitle}</h1>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{t.account.createLead}</p>
          <ul className="mt-6 grid gap-2 text-sm font-semibold">
            {[t.account.benefitQuizzes, t.account.benefitRooms, t.account.benefitScores].map((item) => (
              <li key={item} className="rounded-full border border-line bg-elev px-4 py-2">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </MarqueeFrame>

      <form
        noValidate
        onSubmit={(event) => void onSubmit(event)}
        className="show-panel p-5 sm:p-6"
        aria-describedby={message ? errorId : undefined}
      >
        {user?.isGuest ? <p className="mb-4 text-sm text-muted">{t.account.guestNote}</p> : null}
        <label className="block text-sm font-bold" htmlFor="signup-name">
          {t.name}
          <input
            id="signup-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="nickname"
            required
            aria-invalid={error === "NAME_SHORT"}
            className={fieldClass}
          />
          <span className="mt-1 block font-normal text-muted">{t.account.displayHint}</span>
        </label>
        <label className="mt-4 block text-sm font-bold" htmlFor="signup-email">
          {t.email}
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
            aria-invalid={error === "EMAIL"}
            className={fieldClass}
          />
          <span className="mt-1 block font-normal text-muted">{t.account.emailHint}</span>
        </label>
        <label className="mt-4 block text-sm font-bold" htmlFor="signup-password">
          {t.password}
          <input
            id="signup-password"
            type={show ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            aria-invalid={error === "PASSWORD_SHORT" || error === "PASSWORD_MISMATCH"}
            className={fieldClass}
          />
        </label>
        <button
          type="button"
          className="mt-2 text-sm font-semibold text-muted underline decoration-[var(--gold)] underline-offset-4"
          onClick={() => setShow((value) => !value)}
          aria-pressed={show}
        >
          {show ? t.hidePassword : t.showPassword}
        </button>
        <label className="mt-4 block text-sm font-bold" htmlFor="signup-confirm">
          {t.confirmPassword}
          <input
            id="signup-confirm"
            type={show ? "text" : "password"}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            required
            minLength={8}
            aria-invalid={error === "PASSWORD_MISMATCH"}
            className={fieldClass}
          />
          <span className="mt-1 block font-normal text-muted">{t.passwordRule}</span>
        </label>

        <fieldset className="mt-6 grid gap-3">
          <legend className="sr-only">{t.account.consentsTitle}</legend>
          <ConsentBox
            id="signup-age"
            checked={ageConfirmed}
            onChange={setAgeConfirmed}
            invalid={error === "AGE_REQUIRED"}
          >
            {t.account.ageConfirm}
          </ConsentBox>
          <ConsentBox
            id="signup-terms"
            checked={acceptTerms}
            onChange={setAcceptTerms}
            invalid={error === "TERMS_REQUIRED"}
          >
            {t.account.acceptTermsBefore}{" "}
            <Link href="/villkor" className="font-bold text-ink underline decoration-[var(--gold)] underline-offset-4">
              {t.account.acceptTermsLink}
            </Link>
          </ConsentBox>
          <ConsentBox
            id="signup-privacy"
            checked={acceptPrivacy}
            onChange={setAcceptPrivacy}
            invalid={error === "PRIVACY_REQUIRED"}
          >
            {t.account.acceptPrivacyBefore}{" "}
            <Link
              href="/integritetspolicy"
              className="font-bold text-ink underline decoration-[var(--gold)] underline-offset-4"
            >
              {t.account.acceptPrivacyLink}
            </Link>{" "}
            {t.account.acceptPrivacyAfter}
          </ConsentBox>
        </fieldset>

        {message ? (
          <div className="mt-4" id={errorId}>
            <Alert>{message}</Alert>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="mt-5 flex min-h-14 w-full items-center justify-center rounded-full bg-deep px-5 text-lg font-bold text-[#1c1404] disabled:opacity-60"
        >
          {busy ? t.loading : t.signUp}
        </button>
        <p className="mt-4 text-sm text-muted">
          {t.haveAccount}{" "}
          <Link
            href={`/signin?next=${encodeURIComponent(safeNextPath(nextPath))}`}
            className="font-bold text-ink underline decoration-[var(--gold)] underline-offset-4"
          >
            {t.signIn}
          </Link>
        </p>
      </form>
    </div>
  );
}

function ConsentBox({
  id,
  checked,
  onChange,
  invalid = false,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  invalid?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex items-start gap-3 rounded-2xl border bg-bg px-3 py-3 ${invalid ? "border-bad" : "border-line"}`}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-invalid={invalid}
        className="mt-1 h-5 w-5 shrink-0 accent-[var(--gold)]"
      />
      <label htmlFor={id} className="text-sm font-semibold leading-relaxed">
        {children}
      </label>
    </div>
  );
}
