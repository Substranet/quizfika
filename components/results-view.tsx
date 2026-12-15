"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { ApiError, api } from "@/lib/client-api";
import { formatDuration } from "@/lib/format";
import { Confetti } from "@/components/confetti";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import { Scoreboard } from "@/components/show/scoreboard";
import { CATEGORY_STYLE } from "@/lib/categories";
import { errorText, fill, ratingTitle } from "@/lib/messages";
import { playApplause, playFanfare } from "@/lib/sounds";
import type { PlayState, QuizResult } from "@/lib/types";

export function ResultsView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { messages: t, user, soundOn } = useApp();
  const celebrated = useRef<string | null>(null);
  const [snapshot, setSnapshot] = useState<{
    id: string;
    result: QuizResult | null;
    error: string | null;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const loading = snapshot?.id !== id;
  const result = snapshot?.id === id ? snapshot.result : null;
  const error = snapshot?.id === id ? snapshot.error : null;

  useEffect(() => {
    let ignore = false;
    api<QuizResult>(`/api/quiz/${id}/results`)
      .then((data) => {
        if (!ignore) setSnapshot({ id, result: data, error: null });
      })
      .catch((caught: unknown) => {
        if (!ignore) {
          setSnapshot({
            id,
            result: null,
            error: caught instanceof ApiError ? caught.code : "REQUEST_FAILED",
          });
        }
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  useEffect(() => {
    if (!result || !soundOn) return;
    if (celebrated.current === result.attemptId) return;
    celebrated.current = result.attemptId;
    playFanfare();
    if (result.correctCount >= 5) playApplause();
  }, [result, soundOn]);

  async function playAgain() {
    if (!result || busy) return;
    setBusy(true);
    try {
      const play = await api<PlayState>("/api/quiz/start", {
        method: "POST",
        body: JSON.stringify({
          category: result.category,
          difficulty: result.difficulty,
          timed: result.timed,
        }),
      });
      router.push(`/quiz/${play.attemptId}`);
    } catch (caught) {
      setSnapshot({
        id,
        result,
        error: caught instanceof ApiError ? caught.code : "REQUEST_FAILED",
      });
      setBusy(false);
    }
  }

  if (loading) return <p className="px-4 py-16 text-center text-muted">{t.loading}</p>;
  if (!result) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Alert>{errorText(t, error ?? "NOT_FOUND")}</Alert>
      </div>
    );
  }

  const ratio = result.total === 0 ? 0 : result.correctCount / result.total;
  const headline = ratingTitle(t, result.correctCount);
  const style = CATEGORY_STYLE[result.category];
  const celebrate = result.correctCount >= 5;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <section className={`relative ${style.className}`}>
        <MarqueeFrame>
          <div className="relative px-5 py-6 sm:px-8 sm:py-8">
        <Confetti burst={celebrate} />
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--gold)]">
          <span aria-hidden="true">{style.emoji} </span>
          {t.categories[result.category]} · {t.difficulties[result.difficulty]}
        </p>
        <h1 className="mt-2 font-serif text-4xl uppercase text-ink sm:text-6xl">{headline}</h1>
        <p className="mt-2 text-lg text-muted">{t.results}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-end">
          <div>
            <p className="text-sm font-semibold text-muted">{t.score}</p>
            <Scoreboard value={result.score} label={t.score} />
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <p className="rounded-2xl bg-foam px-4 py-3">
              <span className="block text-muted">{t.correct}</span>
              <span className="text-lg font-bold">
                {fill(t.correctCount, { correct: result.correctCount, total: result.total })}
              </span>
            </p>
            <p className="rounded-2xl bg-foam px-4 py-3">
              <span className="block text-muted">{t.time}</span>
              <span className="text-lg font-bold">{formatDuration(result.totalTimeMs)}</span>
            </p>
          </div>
        </div>
        <div className="mt-4 h-4 overflow-hidden rounded-full bg-foam" aria-hidden="true">
          <div className="pour h-full rounded-full bg-caramel" style={{ width: `${Math.round(ratio * 100)}%` }} />
        </div>
        <p className="mt-4 text-sm text-muted">
          {user?.isGuest ? fill(t.savedGuest, { name: user.name }) : user ? t.savedUser : null}{" "}
          {t.questionsFrom} {t.sources[result.source]}.
        </p>
        {error ? (
          <div className="mt-4">
            <Alert>{errorText(t, error)}</Alert>
          </div>
        ) : null}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => void playAgain()}
            disabled={busy}
            className="min-h-12 flex-1 rounded-full bg-deep px-5 font-bold text-bg disabled:opacity-60"
          >
            {busy ? t.starting : t.playAgain}
          </button>
          <Link
            href="/"
            className="flex min-h-12 flex-1 items-center justify-center rounded-full border border-line px-5 font-bold"
          >
            {t.anotherCategory}
          </Link>
          <Link
            href="/leaderboard"
            className="flex min-h-12 flex-1 items-center justify-center rounded-full border border-line px-5 font-bold"
          >
            {t.seeBoard}
          </Link>
        </div>
          </div>
        </MarqueeFrame>
      </section>

      <h2 className="mt-8 font-serif text-3xl">{t.review}</h2>
      <ol className="mt-4 grid gap-3">
        {result.questions.map((question) => (
          <li key={question.position} className="rounded-3xl border border-line bg-elev p-4">
            <p className="font-semibold">
              {question.position + 1}. {question.prompt}
            </p>
            <p className={`mt-2 text-sm font-bold ${question.isCorrect ? "text-good" : "text-bad"}`}>
              {question.isCorrect ? t.correct : t.incorrect}
              {" · "}
              {question.points} {t.points.toLowerCase()}
              {question.speedBonus > 0 ? ` (${t.speedBonus} +${question.speedBonus})` : ""}
            </p>
            <p className="mt-2 text-sm">
              <span className="text-muted">{t.yourAnswer}: </span>
              {question.selectedAnswer ?? t.noAnswer}
            </p>
            {!question.isCorrect ? (
              <p className="mt-1 text-sm">
                <span className="text-muted">{t.correctAnswer}: </span>
                {question.correctAnswer}
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
