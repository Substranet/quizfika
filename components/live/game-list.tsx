"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { ConfirmDialog } from "@/components/live/confirm-dialog";
import { useApp } from "@/components/providers";
import { ApiError, api } from "@/lib/client-api";
import type { GameSummary } from "@/lib/live/types";
import { formatWhen } from "@/lib/format";
import { errorText } from "@/lib/messages";

export function GameList() {
  const { messages: t, locale, user, authReady } = useApp();
  const [games, setGames] = useState<GameSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<GameSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const closeDialog = useCallback(() => {
    if (!busy) setPending(null);
  }, [busy]);

  useEffect(() => {
    if (!user || user.isGuest) return;
    let ignore = false;
    api<GameSummary[]>("/api/live/games")
      .then((rows) => {
        if (!ignore) setGames(rows);
      })
      .catch((caught: unknown) => {
        if (!ignore) setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      });
    return () => {
      ignore = true;
    };
  }, [user]);

  async function confirmDelete() {
    if (!pending || busy) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/api/live/games/${pending.id}`, { method: "DELETE", body: "{}" });
      setGames((rows) => (rows ?? []).filter((game) => game.id !== pending.id));
      setPending(null);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      setPending(null);
    } finally {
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

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/live" className="text-sm font-semibold text-[var(--gold)]">
        {t.live.back}
      </Link>
      <h1 className="mt-3 font-serif text-4xl uppercase">{t.live.myGames}</h1>
      <p className="mt-2 text-muted">{t.live.gamesLead}</p>
      {error ? (
        <div className="mt-4">
          <Alert>{errorText(t, error)}</Alert>
        </div>
      ) : null}
      {games && games.length === 0 ? <p className="mt-6 text-muted">{t.live.emptyGames}</p> : null}
      <ul className="mt-6 grid gap-3">
        {(games ?? []).map((game) => (
          <li key={game.id} className="show-panel flex items-center gap-3 px-4 py-3">
            <Link href={`/live/spel/${game.id}`} className="min-w-0 flex-1">
              <span className="block font-semibold">{game.title}</span>
              <span className="text-sm text-muted">
                {game.pin} · {formatWhen(game.createdAt, locale)} · {game.playerCount} {t.live.players.toLowerCase()}
              </span>
            </Link>
            <span className="text-sm font-bold uppercase text-[var(--gold)]">
              {game.status === "ended" ? t.live.statusEnded : game.status === "lobby" ? t.live.statusLobby : t.live.statusLive}
            </span>
            <button
              type="button"
              onClick={() => setPending(game)}
              className="shrink-0 rounded-full border border-line px-3 py-2 text-sm font-bold"
            >
              {t.live.deleteGame}
            </button>
          </li>
        ))}
      </ul>
      {pending ? (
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
    </div>
  );
}
