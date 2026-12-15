"use client";

import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { AnswerTile, type AnswerTileState } from "@/components/show/answer-tile";
import { CountdownClock } from "@/components/show/countdown-clock";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import { MoneyLadder } from "@/components/show/money-ladder";
import { ApiError, api } from "@/lib/client-api";
import { CATEGORY_STYLE } from "@/lib/categories";
import { errorText, fill } from "@/lib/messages";
import { BASE_POINTS, TIMER_MS } from "@/lib/scoring";
import { playClockTick, playCorrect, playLock, playWrong } from "@/lib/sounds";
import type { AnswerFeedback, AnswerResponse, PlayState } from "@/lib/types";

const LETTERS = ["a", "b", "c", "d", "1", "2", "3", "4"];

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function QuizPlayer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { messages: t, soundOn } = useApp();
  const [snapshot, setSnapshot] = useState<{
    id: string;
    play: PlayState | null;
    error: string | null;
  } | null>(null);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [pendingNext, setPendingNext] = useState<AnswerResponse | null>(null);
  const [lockedChoice, setLockedChoice] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "locked" | "reveal">("idle");
  const [remaining, setRemaining] = useState(TIMER_MS);
  const sent = useRef<string | null>(null);
  const advanceTimer = useRef<number | null>(null);
  const alive = useRef(true);
  const loading = snapshot?.id !== id;
  const state = snapshot?.id === id ? snapshot.play : null;
  const error = snapshot?.id === id ? snapshot.error : null;

  const advance = useCallback(
    (next: AnswerResponse) => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
      setPendingNext(null);
      setFeedback(null);
      setLockedChoice(null);
      setPhase("idle");
      if (next.status === "completed") {
        router.push(`/quiz/${id}/results`);
        return;
      }
      setSnapshot({ id, play: next, error: null });
    },
    [id, router],
  );

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    };
  }, []);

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
      if (!state?.question || sent.current === state.question.id || phase !== "idle") return;
      const questionId = state.question.id;
      sent.current = questionId;
      setPhase("locked");
      setLockedChoice(choice);
      if (soundOn && choice) playLock();
      try {
        const next = await api<AnswerResponse>(`/api/quiz/${id}/answer`, {
          method: "POST",
          body: JSON.stringify({ questionId, choice }),
        });
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        await wait(reduced ? 160 : 780);
        if (!alive.current) return;
        setPendingNext(next);
        setFeedback(next.feedback);
        setPhase("reveal");
        if (soundOn) {
          if (next.feedback.isCorrect) playCorrect(next.feedback.streak);
          else playWrong();
        }
        const delay = next.feedback.isCorrect ? (reduced ? 700 : 1200) : reduced ? 1000 : 1700;
        advanceTimer.current = window.setTimeout(() => advance(next), delay);
      } catch (caught: unknown) {
        sent.current = null;
        setPhase("idle");
        setLockedChoice(null);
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
      }
    },
    [advance, id, phase, router, soundOn, state],
  );

  useEffect(() => {
    if (!state?.timed || !state.question || phase !== "idle") return;
    const started = new Date(state.questionStartedAt).getTime();
    const offset = new Date(state.serverNow).getTime() - Date.now();
    const timerMs = state.timerMs;
    let lastSecond = Math.ceil(timerMs / 1000);
    const tick = () => {
      const left = timerMs - (Date.now() + offset - started);
      const clamped = Math.max(0, left);
      const seconds = Math.ceil(clamped / 1000);
      if (soundOn && seconds > 0 && seconds <= 5 && seconds !== lastSecond) playClockTick();
      lastSecond = seconds;
      setRemaining(clamped);
      if (left <= 0) void submit(null);
    };
    const handle = window.setInterval(tick, 200);
    const kick = window.setTimeout(tick, 0);
    return () => {
      window.clearInterval(handle);
      window.clearTimeout(kick);
    };
  }, [phase, soundOn, state, submit]);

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
      if (phase === "reveal" && pendingNext && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        advance(pendingNext);
        return;
      }
      const index = LETTERS.indexOf(event.key.toLowerCase()) % 4;
      if (index < 0) return;
      const option = state?.question?.options[index];
      if (!option) return;
      event.preventDefault();
      void submit(option);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, pendingNext, phase, state, submit]);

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

  const style = CATEGORY_STYLE[state.category];
  const seconds = Math.ceil(remaining / 1000);
  const ratio = state.timed ? Math.max(0, Math.min(1, remaining / state.timerMs)) : 1;
  const urgent = state.timed && seconds <= 5 && phase === "idle";
  const earned = feedback ? [...state.earnedPoints, feedback.points] : state.earnedPoints;
  const feedbackText = feedback
    ? feedback.selectedAnswer === null
      ? `${t.timesUpTitle}. ${t.correctAnswer}: ${feedback.correctAnswer}`
      : feedback.isCorrect
        ? `${t.correctBang} ${fill(t.pointsFloat, { points: feedback.points })}`
        : `${t.incorrectBang}. ${t.correctAnswer}: ${feedback.correctAnswer}`
    : phase === "locked"
      ? t.submitting
      : "";

  function tileState(option: string): AnswerTileState {
    if (phase === "reveal" && feedback) {
      if (option === feedback.correctAnswer) return "correct";
      if (option === feedback.selectedAnswer && !feedback.isCorrect) return "wrong";
      return "dim";
    }
    if (phase === "locked" && lockedChoice === option) return "locked";
    if (phase === "locked") return "dim";
    return "idle";
  }

  return (
    <div className={`mx-auto grid max-w-6xl gap-4 px-4 py-6 lg:grid-cols-[11.5rem_minmax(0,1fr)] lg:items-start ${style.className}`}>
      <MoneyLadder
        total={state.total}
        currentIndex={state.questionIndex}
        earned={earned}
        basePoints={BASE_POINTS[state.difficulty]}
        label={fill(t.questionOf, { current: state.questionIndex + 1, total: state.total })}
      />
      <div>
        <div className="mb-4 flex items-center justify-between gap-3 text-sm font-semibold">
          <p>
            <span aria-hidden="true">{style.emoji} </span>
            {t.categories[state.category]} · {t.difficulties[state.difficulty]}
          </p>
          <p className="text-[var(--gold)]">
            {feedback && feedback.streak >= 2
              ? fill(t.streak, { count: feedback.streak })
              : state.timed
                ? t.timedMode
                : t.relaxedMode}
          </p>
        </div>
        <MarqueeFrame>
          <div className="px-4 py-5 sm:px-8 sm:py-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-serif text-sm tracking-[0.16em] text-[var(--gold)]">
                  {fill(t.questionOf, { current: state.questionIndex + 1, total: state.total })}
                </p>
                <h1 className="mt-2 font-serif text-3xl uppercase leading-tight text-ink sm:text-5xl" aria-live="polite">
                  {state.question.prompt}
                </h1>
              </div>
              {state.timed ? (
                <CountdownClock
                  seconds={seconds}
                  ratio={ratio}
                  urgent={urgent}
                  label={`${t.timeLeft} ${seconds} ${t.seconds}`}
                />
              ) : null}
            </div>
            <p className="sr-only" role="status">
              {feedbackText}
            </p>
            {phase !== "idle" ? (
              <div
                className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold ${
                  phase === "reveal" && feedback?.isCorrect
                    ? "bg-goodbg text-good"
                    : phase === "reveal"
                      ? "bg-badbg text-bad"
                      : "bg-foam text-[var(--gold)]"
                }`}
              >
                <p>{feedbackText}</p>
                {feedback && feedback.streak >= 3 ? (
                  <p className="mt-1">
                    {t.combo} {t.hotStreak}
                  </p>
                ) : null}
              </div>
            ) : null}
            <div className="mt-6 grid gap-3" role="group" aria-label={t.answers}>
              {state.question.options.map((option, index) => (
                <AnswerTile
                  key={`${state.question?.id}-${index}`}
                  index={index}
                  label={option}
                  state={tileState(option)}
                  disabled={phase !== "idle"}
                  onClick={() => void submit(option)}
                />
              ))}
            </div>
            {phase === "reveal" ? (
              <button
                type="button"
                onClick={() => {
                  if (pendingNext) advance(pendingNext);
                }}
                className="mt-5 min-h-11 rounded-full bg-deep px-5 text-sm font-bold text-bg"
              >
                {pendingNext?.status === "completed" ? t.results : t.nextQuestion}
              </button>
            ) : (
              <p className="mt-4 text-sm text-muted">{phase === "locked" ? t.submitting : t.keyboardHint}</p>
            )}
          </div>
        </MarqueeFrame>
        {error ? (
          <div className="mt-4">
            <Alert>{errorText(t, error)}</Alert>
          </div>
        ) : null}
      </div>
    </div>
  );
}
