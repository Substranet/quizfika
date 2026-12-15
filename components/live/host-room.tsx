"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { Confetti } from "@/components/confetti";
import { RoomQr } from "@/components/live/room-qr";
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
import type { HostView } from "@/lib/live/types";
import { errorText, fill } from "@/lib/messages";
import { BASE_POINTS } from "@/lib/scoring";
import { isDifficulty } from "@/lib/types";

function useHostClock(serverNow: string | undefined, startedAt: string | null, limitMs: number, running: boolean) {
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

export function HostRoom({ params }: { params: Promise<{ pin: string }> }) {
  const { pin } = use(params);
  const { messages: t, user, authReady } = useApp();
  const poll = usePoll<HostView>(authReady && user && !user.isGuest ? `/api/live/rooms/${pin}` : null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const view = poll.data;
  const running = view?.phase === "question";
  const remaining = useHostClock(view?.serverNow, view?.question?.startedAt ?? null, view?.question?.timeLimitMs ?? 20_000, Boolean(running));
  const seconds = Math.ceil(remaining / 1000);

  async function act(action: string, playerId?: string) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const next = await api<HostView>(`/api/live/rooms/${pin}`, {
        method: "POST",
        body: JSON.stringify({ action, playerId }),
      });
      poll.replace(next);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    const url = `${window.location.origin}/spela/${pin}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (!authReady) return <p className="px-4 py-16 text-center text-muted">{t.loading}</p>;
  if (!user || user.isGuest) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Alert>{t.live.guestHost}</Alert>
        <Link href="/signin" className="mt-4 inline-flex font-bold text-[var(--gold)]">
          {t.live.signInToHost}
        </Link>
      </div>
    );
  }
  if (!view) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        {poll.error ? <Alert>{errorText(t, poll.error)}</Alert> : <p className="text-center text-muted">{t.loading}</p>}
      </div>
    );
  }

  const leader = view.scoreboard[0]?.score ?? 0;
  const answered = view.players.filter((player) => player.answered).length;
  const base = BASE_POINTS[isDifficulty(view.difficulty) ? view.difficulty : "medium"];
  const last = view.question != null && view.question.index + 1 >= view.question.total;

  function tileState(index: number): AnswerTileState {
    if (view?.phase === "reveal" && view.distribution) {
      return index === view.distribution.correctIndex ? "correct" : "dim";
    }
    return "idle";
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        {view.phase === "lobby" ? (
          <MarqueeFrame>
            <div className="px-5 py-8 text-center sm:px-10">
              <p className="font-serif text-sm uppercase tracking-[0.22em] text-[var(--gold)]">{t.live.lobbyKicker}</p>
              <h1 className="mt-2 font-serif text-4xl uppercase sm:text-5xl">{view.title}</h1>
              <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-muted">{t.live.pin}</p>
              <p className="font-serif text-6xl tracking-[0.18em] text-[var(--gold)] sm:text-8xl">{view.pin}</p>
              <div className="mt-6">
                <RoomQr pin={view.pin} alt={t.live.qrAlt} />
              </div>
              <p className="mt-3 text-sm text-muted">{t.live.scan}</p>
              <button type="button" onClick={() => void copyLink()} className="mt-4 min-h-11 rounded-full border border-line px-4 font-semibold">
                {copied ? t.live.copied : t.live.copy}
              </button>
            </div>
          </MarqueeFrame>
        ) : null}

        {view.question ? (
          <>
            <div className="mb-3 flex items-end justify-between gap-3">
              <p className="font-serif text-sm uppercase tracking-[0.16em] text-[var(--gold)]">
                {fill(t.questionOf, { current: view.question.index + 1, total: view.question.total })}
              </p>
              <div className="text-right">
                <p className="text-xs uppercase tracking-wide text-muted">{t.live.leaderScore}</p>
                <Scoreboard value={leader} label={t.live.leaderScore} />
              </div>
            </div>
            <MoneyLadder
              total={view.question.total}
              currentIndex={view.question.index}
              earned={view.earned}
              basePoints={base}
              label={fill(t.questionOf, { current: view.question.index + 1, total: view.question.total })}
            />
            <div className="mt-4">
              <MarqueeFrame>
                <div className="px-4 py-5 sm:px-8 sm:py-7">
                  <div className="flex items-start justify-between gap-4">
                    <h1 className="font-serif text-3xl uppercase leading-tight sm:text-5xl" aria-live="polite">
                      {view.question.prompt}
                    </h1>
                    {view.phase === "question" ? (
                      <CountdownClock
                        seconds={seconds}
                        ratio={Math.max(0, Math.min(1, remaining / view.question.timeLimitMs))}
                        urgent={seconds <= 5}
                        label={`${t.timeLeft} ${seconds} ${t.seconds}`}
                      />
                    ) : null}
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[var(--gold)]">
                    {view.phase === "reveal"
                      ? t.live.distribution
                      : answered >= view.players.length && view.players.length > 0
                        ? t.live.allAnswered
                        : fill(t.live.answeredCount, { count: answered, total: view.players.length })}
                  </p>
                  <div className="mt-5 grid gap-3 md:grid-cols-2">
                    {view.question.options.map((option, index) => {
                      const count = view.distribution?.counts[index] ?? 0;
                      const total = view.distribution ? view.distribution.counts.reduce((sum, value) => sum + value, 0) : 0;
                      const width = total === 0 ? 0 : Math.round((count / total) * 100);
                      return (
                        <div key={`${view.question?.index}-${option}`}>
                          <AnswerTile index={index} label={option} state={tileState(index)} disabled />
                          {view.distribution ? (
                            <div className="mt-1 px-3">
                              <div className="h-2 overflow-hidden rounded-full bg-foam">
                                <div className="h-full bg-[var(--gold)]" style={{ width: `${width}%` }} />
                              </div>
                              <p className="mt-1 text-xs font-semibold text-muted">
                                {count}
                                {index === view.distribution.correctIndex ? ` · ${t.correct}` : ""}
                              </p>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                  {view.distribution && view.distribution.blanks > 0 ? (
                    <p className="mt-3 text-sm text-muted">
                      {t.live.blanks}: {view.distribution.blanks}
                    </p>
                  ) : null}
                </div>
              </MarqueeFrame>
            </div>
          </>
        ) : null}

        {view.phase === "ended" ? (
          <div className="relative">
            <Confetti burst />
            <MarqueeFrame>
              <div className="px-5 py-8 text-center">
                <p className="font-serif text-sm uppercase tracking-[0.18em] text-[var(--gold)]">{t.live.podium}</p>
                <h1 className="mt-2 font-serif text-4xl uppercase">{view.title}</h1>
                <Podium
                  label={t.live.podium}
                  entries={view.scoreboard.slice(0, 3).map((row) => ({
                    id: row.playerId,
                    rank: row.rank,
                    name: row.nickname,
                    score: row.score,
                  }))}
                />
                <Link href={`/live/spel/${view.id}`} className="mt-6 inline-flex min-h-12 items-center rounded-full bg-deep px-5 font-bold text-[#1c1404]">
                  {t.live.seeResults}
                </Link>
              </div>
            </MarqueeFrame>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-2">
          {view.phase === "lobby" ? (
            <button type="button" disabled={busy || view.players.length === 0} onClick={() => void act("start")} className="min-h-12 rounded-full bg-deep px-5 font-bold text-[#1c1404] disabled:opacity-50">
              {t.live.start}
            </button>
          ) : null}
          {view.phase === "question" ? (
            <button type="button" disabled={busy} onClick={() => void act("reveal")} className="min-h-12 rounded-full bg-deep px-5 font-bold text-[#1c1404] disabled:opacity-50">
              {t.live.reveal}
            </button>
          ) : null}
          {view.phase === "reveal" ? (
            <button type="button" disabled={busy} onClick={() => void act("next")} className="min-h-12 rounded-full bg-deep px-5 font-bold text-[#1c1404] disabled:opacity-50">
              {last ? t.live.toPodium : t.live.next}
            </button>
          ) : null}
          {view.phase !== "ended" ? (
            <>
              <button type="button" disabled={busy} onClick={() => void act(view.locked ? "unlock" : "lock")} className="min-h-12 rounded-full border border-line px-4 font-semibold">
                {view.locked ? t.live.unlock : t.live.lock}
              </button>
              <button type="button" disabled={busy} onClick={() => void act("end")} className="min-h-12 rounded-full border border-line px-4 font-semibold">
                {t.live.end}
              </button>
            </>
          ) : null}
        </div>
        {view.locked ? <p className="mt-2 text-sm text-muted">{t.live.lockedNote}</p> : null}
        {view.phase === "lobby" && view.players.length === 0 ? <p className="mt-2 text-sm text-muted">{t.errors.NEED_PLAYERS}</p> : null}
        {error ? (
          <div className="mt-3">
            <Alert>{errorText(t, error)}</Alert>
          </div>
        ) : null}
        {view.phase !== "lobby" ? <Standings title={t.live.standings} rows={view.scoreboard} youLabel={t.you} /> : null}
      </div>

      <aside className="show-panel h-fit p-4">
        <h2 className="font-serif text-2xl uppercase">{t.live.players}</h2>
        <p className="text-sm text-muted">
          {t.live.pin} {view.pin}
        </p>
        {view.players.length === 0 ? <p className="mt-3 text-sm text-muted">{t.live.noPlayers}</p> : null}
        <ul className="mt-3 grid gap-2">
          {view.players.map((player) => (
            <li key={player.id} className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2">
              <span className="min-w-0 truncate font-semibold">
                {player.nickname}
                {view.phase === "question" && player.answered ? <span className="ml-2 text-xs text-[var(--gold)]">{t.live.buzzed}</span> : null}
              </span>
              <span className="font-serif text-xl">{player.score}</span>
              {view.phase !== "ended" ? (
                <button
                  type="button"
                  className="text-sm font-semibold text-muted"
                  onClick={() => {
                    if (window.confirm(t.live.kickConfirm)) void act("kick", player.id);
                  }}
                >
                  {t.live.remove}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
