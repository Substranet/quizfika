"use client";

import { use, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Alert } from "@/components/alert";
import { Confetti } from "@/components/confetti";
import { Standings } from "@/components/live/standings";
import { usePoll } from "@/components/live/use-poll";
import { useApp } from "@/components/providers";
import { AnswerTile, type AnswerTileState } from "@/components/show/answer-tile";
import { CountdownClock } from "@/components/show/countdown-clock";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import { MoneyLadder } from "@/components/show/money-ladder";
import { Podium } from "@/components/show/podium";
import { Scoreboard } from "@/components/show/scoreboard";
import { ApiError, api } from "@/lib/client-api";
import { BUZZER_HEADER } from "@/lib/live/constants";
import type { PlayerView } from "@/lib/live/types";
import { errorText, fill } from "@/lib/messages";
import { BASE_POINTS } from "@/lib/scoring";
import { playApplause, playClockTick, playCorrect, playFanfare, playLock, playWrong } from "@/lib/sounds";
import { isDifficulty } from "@/lib/types";

const STORAGE = (pin: string) => `quizfika-buzzer:${pin}`;
const KEYS = ["a", "b", "c", "d", "1", "2", "3", "4"];

function useRemaining(serverNow: string | undefined, startedAt: string | null, limitMs: number, running: boolean) {
  const [remaining, setRemaining] = useState(limitMs);
  useEffect(() => {
    if (!running || !startedAt || !serverNow) return;
    const offset = new Date(serverNow).getTime() - Date.now();
    const started = new Date(startedAt).getTime();
    const tick = () => setRemaining(Math.max(0, limitMs - (Date.now() + offset - started)));
    const kick = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 200);
    return () => {
      window.clearTimeout(kick);
      window.clearInterval(id);
    };
  }, [limitMs, running, serverNow, startedAt]);
  return running ? remaining : limitMs;
}

export function PlayerRoom({ params }: { params: Promise<{ pin: string }> }) {
  const { pin } = use(params);
  const { messages: t, soundOn } = useApp();
  const token = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("quizfika-buzzer", onStoreChange);
      return () => window.removeEventListener("quizfika-buzzer", onStoreChange);
    },
    () => window.localStorage.getItem(STORAGE(pin)),
    () => null,
  );
  const [nickname, setNickname] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [sending, setSending] = useState(false);
  const celebrated = useRef<string | null>(null);
  const lastTick = useRef<number | null>(null);
  const poll = usePoll<PlayerView>(`/api/live/play/${pin}`, token);
  const view = poll.data;
  const running = view?.phase === "question" && !view.you.answered;
  const remaining = useRemaining(view?.serverNow, view?.question?.startedAt ?? null, view?.question?.timeLimitMs ?? 20_000, Boolean(running));
  const seconds = Math.ceil(remaining / 1000);
  const base = BASE_POINTS[view && isDifficulty(view.difficulty) ? view.difficulty : "medium"];

  useEffect(() => {
    if (!view || !soundOn) return;
    if (view.phase === "reveal" && view.reveal) {
      const key = `reveal:${view.question?.index}`;
      if (celebrated.current !== key) {
        celebrated.current = key;
        if (view.reveal.correct) playCorrect(Math.max(1, view.you.correctCount));
        else playWrong();
      }
    }
    if (view.phase === "ended" && celebrated.current !== "ended") {
      celebrated.current = "ended";
      playFanfare();
      playApplause();
    }
  }, [soundOn, view]);

  useEffect(() => {
    if (!soundOn || view?.phase !== "question" || !running) return;
    if (seconds > 0 && seconds <= 5 && lastTick.current !== seconds) {
      lastTick.current = seconds;
      playClockTick();
    }
  }, [running, seconds, soundOn, view?.phase]);

  async function join(event: React.FormEvent) {
    event.preventDefault();
    if (joining) return;
    setJoining(true);
    setJoinError(null);
    try {
      const joined = await api<{ token: string; view: PlayerView }>("/api/live/join", {
        method: "POST",
        body: JSON.stringify({ pin, nickname }),
      });
      window.localStorage.setItem(STORAGE(pin), joined.token);
      window.dispatchEvent(new Event("quizfika-buzzer"));
      poll.replace(joined.view);
    } catch (caught) {
      setJoinError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
    } finally {
      setJoining(false);
    }
  }

  const pick = useCallback(
    async (index: number) => {
      if (!view || view.phase !== "question" || view.you.answered || sending || remaining <= 0) return;
      setSending(true);
      if (soundOn) playLock();
      try {
        const next = await api<PlayerView>(`/api/live/play/${pin}/answer`, {
          method: "POST",
          headers: token ? { [BUZZER_HEADER]: token } : undefined,
          body: JSON.stringify({ choiceIndex: index }),
        });
        poll.replace(next);
      } catch (caught) {
        setJoinError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      } finally {
        setSending(false);
      }
    },
    [pin, poll, remaining, sending, soundOn, token, view],
  );

  useEffect(() => {
    if (!view || view.phase !== "question" || view.you.answered) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const index = KEYS.indexOf(event.key.toLowerCase());
      if (index < 0) return;
      event.preventDefault();
      void pick(index % 4);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pick, view]);

  const formError = joinError ?? (poll.error && poll.error !== "UNAUTHORIZED" ? poll.error : null);

  if (!view && !formError && poll.error !== "UNAUTHORIZED") {
    return <p className="px-4 py-16 text-center text-muted">{t.loading}</p>;
  }

  if (poll.error === "PLAYER_REMOVED") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Alert>{t.live.kicked}</Alert>
      </div>
    );
  }

  if (!view) {
    return (
      <div className="mx-auto max-w-lg px-4 py-8">
        <MarqueeFrame>
          <form onSubmit={(event) => void join(event)} className="px-5 py-7">
            <p className="font-serif text-sm uppercase tracking-[0.18em] text-[var(--gold)]">{t.live.lobbyKicker}</p>
            <h1 className="mt-2 font-serif text-4xl uppercase">{t.live.join}</h1>
            <p className="mt-2 text-muted">{t.live.joinLead}</p>
            <p className="mt-4 font-serif text-5xl tracking-[0.2em]">{pin}</p>
            <label className="mt-5 block text-sm font-bold">
              {t.nickname}
              <input
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                maxLength={16}
                autoComplete="nickname"
                className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-base"
              />
            </label>
            {formError ? (
              <div className="mt-4">
                <Alert>{errorText(t, formError)}</Alert>
              </div>
            ) : null}
            <button type="submit" disabled={joining} className="mt-5 flex min-h-12 w-full items-center justify-center rounded-full bg-deep font-bold text-[#1c1404] disabled:opacity-50">
              {joining ? t.live.joining : t.live.join}
            </button>
          </form>
        </MarqueeFrame>
      </div>
    );
  }

  const question = view.question;
  const ratio = question ? Math.max(0, Math.min(1, remaining / question.timeLimitMs)) : 1;

  function tileState(index: number): AnswerTileState {
    if (view?.phase === "reveal" && view.reveal) {
      if (index === view.reveal.correctIndex) return "correct";
      if (index === view.reveal.yourIndex && !view.reveal.correct) return "wrong";
      return "dim";
    }
    if (view?.you.answered) return index === view.you.choiceIndex ? "locked" : "dim";
    if (remaining <= 0) return "dim";
    return "idle";
  }

  const status =
    view.phase === "reveal" && view.reveal
      ? view.reveal.yourIndex == null
        ? `${t.live.missed}. ${t.correctAnswer}: ${question?.options[view.reveal.correctIndex] ?? ""}`
        : view.reveal.correct
          ? `${t.correctBang} ${fill(t.pointsFloat, { points: view.reveal.points })}`
          : `${t.incorrectBang}. ${t.correctAnswer}: ${question?.options[view.reveal.correctIndex] ?? ""}`
      : view.you.answered
        ? t.live.waitingAnswer
        : remaining <= 0
          ? t.live.timeUp
          : "";

  return (
    <div className="mx-auto max-w-lg px-3 py-4 sm:px-4">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--gold)]">{view.you.nickname}</p>
          <p className="text-sm text-muted">{t.live.yourScore}</p>
        </div>
        <Scoreboard value={view.you.score} label={t.live.yourScore} />
      </div>
      {view.phase === "lobby" ? (
        <MarqueeFrame>
          <div className="px-5 py-8 text-center">
            <p className="font-serif text-sm uppercase tracking-[0.18em] text-[var(--gold)]">{t.live.youAreIn}</p>
            <h1 className="mt-2 font-serif text-4xl uppercase">{view.title}</h1>
            <p className="mt-3 text-muted">{t.live.waitingHost}</p>
            <ul className="mt-4 text-sm font-semibold">
              {view.names.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </MarqueeFrame>
      ) : null}
      {question ? (
        <>
          <MoneyLadder
            total={question.total}
            currentIndex={question.index}
            earned={view.earned}
            basePoints={base}
            label={fill(t.questionOf, { current: question.index + 1, total: question.total })}
          />
          <div className="mt-4">
            <MarqueeFrame>
              <div className="px-4 py-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-sm tracking-[0.16em] text-[var(--gold)]">
                      {fill(t.questionOf, { current: question.index + 1, total: question.total })}
                    </p>
                    <h1 className="mt-2 font-serif text-3xl uppercase leading-tight" aria-live="polite">
                      {question.prompt}
                    </h1>
                  </div>
                  {view.phase === "question" ? (
                    <CountdownClock
                      seconds={seconds}
                      ratio={ratio}
                      urgent={seconds <= 5}
                      label={`${t.timeLeft} ${seconds} ${t.seconds}`}
                    />
                  ) : null}
                </div>
                {status ? (
                  <p className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold ${view.reveal?.correct ? "bg-goodbg text-good" : view.phase === "reveal" ? "bg-badbg text-bad" : "bg-foam text-[var(--gold)]"}`} role="status">
                    {status}
                  </p>
                ) : null}
                <div className="mt-5 grid gap-3" role="group" aria-label={t.answers}>
                  {question.options.map((option, index) => (
                    <AnswerTile
                      key={`${question.index}-${option}`}
                      index={index}
                      label={option}
                      state={tileState(index)}
                      disabled={view.phase !== "question" || view.you.answered || sending || remaining <= 0}
                      onClick={() => void pick(index)}
                    />
                  ))}
                </div>
                {view.you.answered && view.phase === "question" ? (
                  <p className="mt-3 text-sm text-muted">{t.live.buzzed}</p>
                ) : null}
              </div>
            </MarqueeFrame>
          </div>
        </>
      ) : null}
      {view.scoreboard ? <Standings title={t.live.standings} rows={view.scoreboard} youLabel={t.you} /> : null}
      {view.podium ? (
        <div className="relative">
          <Confetti burst />
          <Podium
            label={t.live.podium}
            entries={(view.scoreboard ?? []).slice(0, 3).map((row) => ({
              id: row.playerId,
              rank: row.rank,
              name: row.nickname,
              score: row.score,
              highlight: row.you,
            }))}
          />
        </div>
      ) : null}
      {joinError ? (
        <div className="mt-4">
          <Alert>{errorText(t, joinError)}</Alert>
        </div>
      ) : null}
    </div>
  );
}
