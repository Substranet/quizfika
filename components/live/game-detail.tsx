"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { ConfirmDialog } from "@/components/live/confirm-dialog";
import { Standings } from "@/components/live/standings";
import { useApp } from "@/components/providers";
import { Podium } from "@/components/show/podium";
import { Scoreboard } from "@/components/show/scoreboard";
import { ApiError, api } from "@/lib/client-api";
import type { GameDetail } from "@/lib/live/types";
import { formatWhen } from "@/lib/format";
import { errorText, fill } from "@/lib/messages";

export function GameDetailView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { messages: t, locale, user, authReady } = useApp();
  const [game, setGame] = useState<GameDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const closeDialog = useCallback(() => {
    if (!busy) setConfirming(false);
  }, [busy]);

  useEffect(() => {
    if (!user || user.isGuest) return;
    let ignore = false;
    api<GameDetail>(`/api/live/games/${id}`)
      .then((data) => {
        if (!ignore) setGame(data);
      })
      .catch((caught: unknown) => {
        if (!ignore) setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      });
    return () => {
      ignore = true;
    };
  }, [id, user]);

  async function confirmDelete() {
    if (!game || busy) return;
    setBusy(true);
    try {
      await api(`/api/live/games/${game.id}`, { method: "DELETE", body: "{}" });
      router.push("/live/spel");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      setConfirming(false);
      setBusy(false);
    }
  }

  if (!authReady) return <p className="px-4 py-16 text-center text-muted">{t.loading}</p>;
  if (!user || user.isGuest) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Alert>{t.live.guestHost}</Alert>
      </div>
    );
  }
  if (error || (!game && error)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <Alert>{errorText(t, error ?? "NOT_FOUND")}</Alert>
      </div>
    );
  }
  if (!game) return <p className="px-4 py-16 text-center text-muted">{t.loading}</p>;

  const active = game.players.filter((player) => !player.removed);
  const ranked = [...active].sort((a, b) => b.score - a.score || a.nickname.localeCompare(b.nickname, locale));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/live/spel" className="text-sm font-semibold text-[var(--gold)]">
        {t.live.back}
      </Link>
      <p className="mt-4 text-sm uppercase tracking-[0.16em] text-[var(--gold)]">{t.live.resultsTitle}</p>
      <h1 className="mt-1 font-serif text-4xl uppercase">{game.title}</h1>
      <p className="mt-2 text-sm text-muted">
        {game.pin} · {formatWhen(game.createdAt, locale)}
      </p>
      {game.status !== "ended" ? (
        <Link href={`/live/rum/${game.pin}`} className="mt-3 inline-flex font-semibold text-[var(--gold)]">
          {t.live.openHost}
        </Link>
      ) : null}
      <div className="mt-5">
        <Scoreboard value={ranked[0]?.score ?? 0} label={t.live.leaderScore} />
      </div>
      <Podium
        label={t.live.podium}
        entries={ranked.slice(0, 3).map((player, index) => ({
          id: player.id,
          rank: index + 1,
          name: player.nickname,
          score: player.score,
          detail: fill(t.correctCount, { correct: player.correctCount, total: game.questions.length }),
        }))}
      />
      <Standings
        title={t.live.standings}
        rows={ranked.map((player, index) => ({
          rank: index + 1,
          playerId: player.id,
          nickname: player.nickname,
          score: player.score,
        }))}
        youLabel={t.you}
      />
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a href={`/api/live/games/${game.id}/csv`} className="inline-flex min-h-12 items-center rounded-full bg-deep px-5 font-bold text-[#1c1404]">
          {t.live.exportCsv}
        </a>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex min-h-12 items-center rounded-full border border-line px-5 font-bold"
        >
          {t.live.deleteGame}
        </button>
        <p className="text-sm text-muted">{t.live.csvHelp}</p>
      </div>
      {confirming ? (
        <ConfirmDialog
          title={t.live.deleteGameTitle}
          body={t.live.deleteGameBody}
          confirmLabel={t.live.deleteGame}
          cancelLabel={t.live.cancel}
          busy={busy}
          onConfirm={() => void confirmDelete()}
          onCancel={closeDialog}
        />
      ) : null}
      <h2 className="mt-8 font-serif text-2xl uppercase">{t.live.perQuestion}</h2>
      <div className="mt-3 grid gap-4">
        {game.questions.map((question) => (
          <article key={question.position} className="show-panel p-4">
            <h3 className="font-semibold">
              {fill(t.live.questionWord, { n: question.position + 1 })}. {question.prompt}
            </h3>
            <p className="mt-1 text-sm text-[var(--gold)]">
              {t.correctAnswer}: {question.options[question.correctIndex]}
            </p>
            <ul className="mt-3 grid gap-1 text-sm">
              {question.answers.map((answer) => (
                <li key={answer.playerId} className="flex flex-wrap justify-between gap-2 border-t border-line py-2">
                  <span className="font-semibold">{answer.nickname}</span>
                  <span>
                    {answer.choiceIndex == null ? t.live.missed : (question.options[answer.choiceIndex] ?? t.live.missed)}
                    {" · "}
                    {answer.points} {t.points.toLowerCase()}
                    {answer.speedBonus > 0 ? ` (+${answer.speedBonus})` : ""}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
