"use client";

import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { ApiError, api } from "@/lib/client-api";
import { errorText, fill } from "@/lib/messages";
import { TIMER_MS } from "@/lib/scoring";
import type { PlayState } from "@/lib/types";

export function QuizPlayer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { messages: t } = useApp();
  const [snapshot, setSnapshot] = useState<{
    id: string;
    play: PlayState | null;
    error: string | null;
  } | null>(null);
  const [remaining, setRemaining] = useState(TIMER_MS);
  const [submitting, setSubmitting] = useState(false);
  const sent = useRef<string | null>(null);
  const loading = snapshot?.id !== id;
  const state = snapshot?.id === id ? snapshot.play : null;
  const error = snapshot?.id === id ? snapshot.error : null;

  useEffect(() => {
    let ignore = false;
    api<PlayState>(`/api/quiz/${id}`)
      .then((data) => {
        if (ignore) return;
        if (data.status === "completed") router.replace(`/quiz/${id}/results`);
        setSnapshot({ id, play: data, error: null });
      })
      .catch((caught: unknown) => {
        if (!ignore) {
          setSnapshot({
            id,
            play: null,
            error: caught instanceof ApiError ? caught.code : "REQUEST_FAILED",
          });
        }
      });
    return () => {
      ignore = true;
    };
  }, [id, router]);

  const submit = useCallback(
    async (choice: string | null) => {
      if (!state?.question || sent.current === state.question.id) return;
      const questionId = state.question.id;
      sent.current = questionId;
      setSubmitting(true);
      try {
        const next = await api<PlayState>(`/api/quiz/${id}/answer`, {
          method: "POST",
          body: JSON.stringify({ questionId, choice }),
        });
        if (next.status === "completed") {
          router.push(`/quiz/${id}/results`);
          return;
        }
        setSnapshot({ id, play: next, error: null });
      } catch (caught: unknown) {
        sent.current = null;
        const code = caught instanceof ApiError ? caught.code : "REQUEST_FAILED";
        if (code === "STALE_QUESTION" || code === "QUIZ_FINISHED") {
          const fresh = await api<PlayState>(`/api/quiz/${id}`).catch(() => null);
          if (fresh?.status === "completed") {
            router.push(`/quiz/${id}/results`);
            return;
          }
          if (fresh) {
            setSnapshot({ id, play: fresh, error: null });
            return;
          }
        }
        setSnapshot({ id, play: state, error: code });
      } finally {
        setSubmitting(false);
      }
    },
    [id, router, state],
  );

  useEffect(() => {
    if (!state?.timed || !state.question) return;
    const started = new Date(state.questionStartedAt).getTime();
    const offset = new Date(state.serverNow).getTime() - Date.now();
    const timerMs = state.timerMs;
    const tick = () => {
      const left = timerMs - (Date.now() + offset - started);
      setRemaining(Math.max(0, left));
      if (left <= 0) void submit(null);
    };
    const handle = window.setInterval(tick, 200);
    const kick = window.setTimeout(tick, 0);
    return () => {
      window.clearInterval(handle);
      window.clearTimeout(kick);
    };
  }, [state, submit]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }
      const index = ["1", "2", "3", "4"].indexOf(event.key);
      const option = state?.question?.options[index];
      if (!option) return;
      event.preventDefault();
      void submit(option);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state, submit]);

  if (loading) {
    return <p className="px-4 py-16 text-center text-muted">{t.loadingQuestion}</p>;
  }
  if (!state?.question) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Alert>{errorText(t, error ?? "NOT_FOUND")}</Alert>
      </div>
    );
  }

  const seconds = Math.ceil(remaining / 1000);
  const ratio = state.timed ? Math.max(0, Math.min(1, remaining / state.timerMs)) : 1;
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const progress = ((state.questionIndex + 1) / state.total) * 100;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between gap-3 text-sm font-semibold text-muted">
        <p>
          {t.categories[state.category]} · {t.difficulties[state.difficulty]}
        </p>
        <p>{state.timed ? t.timedMode : t.relaxedMode}</p>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-foam"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={state.total}
        aria-valuenow={state.questionIndex + 1}
        aria-label={fill(t.questionOf, { current: state.questionIndex + 1, total: state.total })}
      >
        <div className="h-full rounded-full bg-caramel" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-3 text-sm font-bold">
        {fill(t.questionOf, { current: state.questionIndex + 1, total: state.total })}
      </p>

      <article className="mt-4 rounded-[2rem] border border-line bg-elev p-5 shadow-[var(--shadow)] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-serif text-3xl leading-snug text-ink" aria-live="polite">
            {state.question.prompt}
          </h1>
          {state.timed ? (
            <div
              className="relative grid h-16 w-16 shrink-0 place-items-center"
              role="timer"
              aria-label={`${t.timeLeft} ${seconds} ${t.seconds}`}
            >
              <svg viewBox="0 0 56 56" className="h-16 w-16 -rotate-90">
                <circle cx="28" cy="28" r={radius} className="fill-none stroke-foam" strokeWidth="5" />
                <circle
                  cx="28"
                  cy="28"
                  r={radius}
                  className="fill-none stroke-caramel"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - ratio)}
                />
              </svg>
              <span className="absolute text-sm font-bold" aria-hidden="true">
                {seconds}
              </span>
            </div>
          ) : null}
        </div>
        {state.timed && seconds === 0 ? (
          <p className="sr-only" role="status">
            {t.timesUp}
          </p>
        ) : null}

        <div className="mt-6 grid gap-3" role="group" aria-label={t.answers}>
          {state.question.options.map((option, index) => (
            <button
              key={`${state.question?.id}-${index}`}
              type="button"
              disabled={submitting}
              onClick={() => void submit(option)}
              className="flex min-h-14 items-center gap-3 rounded-2xl border border-line bg-bg px-4 py-3 text-left text-base font-semibold hover:border-caramel hover:bg-foam disabled:opacity-60"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-foam text-sm" aria-hidden="true">
                {index + 1}
              </span>
              <span>{option}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">{submitting ? t.submitting : t.keyboardHint}</p>
        {error ? (
          <div className="mt-4">
            <Alert>{errorText(t, error)}</Alert>
          </div>
        ) : null}
      </article>
    </div>
  );
}
