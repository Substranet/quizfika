"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { ApiError, api } from "@/lib/client-api";
import { formatDuration, formatWhen } from "@/lib/format";
import { errorText } from "@/lib/messages";
import type { HistoryAttempt, HistoryBest, PublicUser } from "@/lib/types";

type HistoryResponse = {
  user: PublicUser;
  attempts: HistoryAttempt[];
  bests: HistoryBest[];
};

export function HistoryView() {
  const { messages: t, locale, authReady } = useApp();
  const [data, setData] = useState<HistoryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady) return;
    let ignore = false;
    api<HistoryResponse>("/api/history")
      .then((payload) => {
        if (!ignore) setData(payload);
      })
      .catch((caught: unknown) => {
        if (!ignore) setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [authReady]);

  if (!authReady || loading) return <p className="px-4 py-16 text-center text-muted">{t.loadingHistory}</p>;
  if (error === "UNAUTHORIZED" || (!data && error)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <h1 className="font-serif text-4xl">{t.history}</h1>
        <p className="mt-4 text-muted">{error === "UNAUTHORIZED" ? t.signInPrompt : errorText(t, error ?? "REQUEST_FAILED")}</p>
        <div className="mt-6 flex gap-3">
          <Link href="/signin" className="rounded-full bg-deep px-5 py-3 font-bold text-bg">
            {t.signIn}
          </Link>
          <Link href="/" className="rounded-full border border-line px-5 py-3 font-bold">
            {t.home}
          </Link>
        </div>
      </div>
    );
  }
  if (!data) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">{t.history}</h1>
      <p className="mt-2 text-muted">
        {data.user.name}
        {data.user.isGuest && data.user.name !== t.guest ? ` · ${t.guest}` : ""}
      </p>
      {data.user.isGuest ? (
        <p className="mt-4 rounded-3xl border border-line bg-foam px-4 py-3 text-sm">
          {t.guestHistoryNote}{" "}
          <Link href="/signup" className="font-bold underline">
            {t.signUp}
          </Link>
        </p>
      ) : null}

      <h2 className="mt-8 font-serif text-3xl">{t.highScores}</h2>
      {data.bests.length === 0 ? <p className="mt-3 text-muted">{t.emptyHistory}</p> : null}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {data.bests.map((best) => (
          <li key={`${best.category}-${best.difficulty}`} className="rounded-3xl border border-line bg-elev p-4">
            <p className="text-sm font-bold text-muted">
              {t.categories[best.category]} · {t.difficulties[best.difficulty]}
            </p>
            <p className="mt-1 font-serif text-4xl">{best.score}</p>
            <p className="text-sm text-muted">{formatWhen(best.completedAt, locale)}</p>
            <Link href={`/quiz/${best.attemptId}/results`} className="mt-3 inline-block font-bold underline">
              {t.viewResults}
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 font-serif text-3xl">{t.recentGames}</h2>
      <ul className="mt-4 grid gap-3">
        {data.attempts.map((attempt) => (
          <li key={attempt.id} className="flex flex-col gap-3 rounded-3xl border border-line bg-elev p-4 sm:flex-row sm:items-center">
            <div className="flex-1">
              <p className="font-bold">
                {t.categories[attempt.category]} · {t.difficulties[attempt.difficulty]}
              </p>
              <p className="text-sm text-muted">
                {attempt.status === "completed" ? t.completed : t.inProgress}
                {attempt.status === "completed"
                  ? ` · ${attempt.score} ${t.points.toLowerCase()} · ${attempt.correctCount}/10 · ${formatDuration(attempt.totalTimeMs)}`
                  : ""}
                {" · "}
                {formatWhen(attempt.completedAt ?? attempt.startedAt, locale)}
              </p>
            </div>
            <Link
              href={attempt.status === "completed" ? `/quiz/${attempt.id}/results` : `/quiz/${attempt.id}`}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 font-bold"
            >
              {attempt.status === "completed" ? t.viewResults : t.resume}
            </Link>
          </li>
        ))}
      </ul>
      {error && error !== "UNAUTHORIZED" ? (
        <div className="mt-4">
          <Alert>{errorText(t, error)}</Alert>
        </div>
      ) : null}
    </div>
  );
}
