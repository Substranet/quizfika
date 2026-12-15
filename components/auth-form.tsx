"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { ApiError, api } from "@/lib/client-api";
import { errorText } from "@/lib/messages";
import { safeNextPath } from "@/lib/safe-next";
import type { PublicUser } from "@/lib/types";

export function AuthForm({ mode, nextPath = "/" }: { mode: "signin" | "signup"; nextPath?: string }) {
  const { messages: t, refreshUser } = useApp();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const signUp = mode === "signup";

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!email.includes("@") || !email.includes(".")) {
      setError("EMAIL");
      return;
    }
    if (password.length < 8) {
      setError("PASSWORD_SHORT");
      return;
    }
    if (signUp && name.trim().length < 2) {
      setError("NAME_SHORT");
      return;
    }
    if (signUp && password !== confirm) {
      setError("PASSWORD_MISMATCH");
      return;
    }
    setBusy(true);
    try {
      await api<{ user: PublicUser }>(signUp ? "/api/auth/signup" : "/api/auth/signin", {
        method: "POST",
        body: JSON.stringify(signUp ? { name, email, password } : { email, password }),
      });
      await refreshUser();
      router.push(safeNextPath(nextPath, signUp ? "/live/quiz/ny" : "/"));
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      setBusy(false);
    }
  }

  const message =
    error === "PASSWORD_MISMATCH"
      ? t.passwordMismatch
      : error === "EMAIL"
        ? t.invalidEmail
        : error === "PASSWORD_SHORT"
          ? t.passwordShort
          : error === "NAME_SHORT"
            ? t.nameShort
            : error === "INVALID_INPUT"
              ? t.errors.INVALID_INPUT
              : error
                ? errorText(t, error)
                : null;

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <form onSubmit={(event) => void onSubmit(event)} className="rounded-[2rem] border border-line bg-elev p-6 shadow-[var(--shadow)]">
        <h1 className="font-serif text-4xl">{signUp ? t.signUpTitle : t.signInTitle}</h1>
        <p className="mt-2 text-sm text-muted">{signUp ? t.signUpLead : t.signInLead}</p>
        {signUp ? (
          <label className="mt-5 block text-sm font-bold">
            {t.name}
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
              className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3 font-normal"
            />
          </label>
        ) : null}
        <label className="mt-4 block text-sm font-bold">
          {t.email}
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
            className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3 font-normal"
          />
        </label>
        <label className="mt-4 block text-sm font-bold">
          {t.password}
          <input
            type={show ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={signUp ? "new-password" : "current-password"}
            required
            minLength={8}
            className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3 font-normal"
          />
        </label>
        <button type="button" className="mt-2 text-sm font-semibold text-muted" onClick={() => setShow((value) => !value)}>
          {show ? t.hidePassword : t.showPassword}
        </button>
        {signUp ? (
          <label className="mt-4 block text-sm font-bold">
            {t.confirmPassword}
            <input
              type={show ? "text" : "password"}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
              className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3 font-normal"
            />
            <span className="mt-1 block font-normal text-muted">{t.passwordRule}</span>
          </label>
        ) : null}
        {message ? (
          <div className="mt-4">
            <Alert>{message}</Alert>
          </div>
        ) : null}
        <button
          type="submit"
          disabled={busy}
          className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full bg-deep font-bold text-bg disabled:opacity-60"
        >
          {busy ? t.loading : signUp ? t.signUp : t.signIn}
        </button>
        <p className="mt-4 text-sm text-muted">
          {signUp ? t.haveAccount : t.noAccount}{" "}
          <Link href={signUp ? "/signin" : "/signup"} className="font-bold text-ink underline">
            {signUp ? t.signIn : t.signUp}
          </Link>
        </p>
        <p className="mt-3 text-xs text-muted">{t.demoHint}</p>
      </form>
    </div>
  );
}
