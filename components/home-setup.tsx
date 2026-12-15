"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import { ShowWordmark } from "@/components/show/wordmark";
import { CreateQuizLink } from "@/components/create-quiz-link";
import { ApiError, api } from "@/lib/client-api";
import { CATEGORY_STYLE } from "@/lib/categories";
import { one } from "@/lib/format";
import { errorText } from "@/lib/messages";
import {
  CATEGORIES,
  DIFFICULTIES,
  isCategory,
  isDifficulty,
  type Category,
  type Difficulty,
  type PlayState,
} from "@/lib/types";

export function HomeSetup({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = use(searchParams);
  const requestedCategory = one(params.category);
  const requestedDifficulty = one(params.difficulty);
  const { messages: t, user, authReady, refreshUser } = useApp();
  const router = useRouter();
  const [category, setCategory] = useState<Category>(
    isCategory(requestedCategory) ? requestedCategory : "general",
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    isDifficulty(requestedDifficulty) ? requestedDifficulty : "easy",
  );
  const [timed, setTimed] = useState(true);
  const [nickname, setNickname] = useState(t.defaultNickname);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tone = CATEGORY_STYLE[category];

  async function start(event: React.FormEvent) {
    event.preventDefault();
    if (!authReady || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (!user) {
        await api("/api/auth/guest", {
          method: "POST",
          body: JSON.stringify({ nickname: nickname.trim() || t.defaultNickname }),
        });
        await refreshUser();
      }
      const play = await api<PlayState>("/api/quiz/start", {
        method: "POST",
        body: JSON.stringify({ category, difficulty, timed }),
      });
      router.push(`/quiz/${play.attemptId}`);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:py-14">
      <section>
        <MarqueeFrame>
          <div className="px-5 py-7 sm:px-8">
            <ShowWordmark className="text-5xl sm:text-6xl" />
            <p className="mt-4 text-sm font-bold uppercase tracking-[0.22em] text-[var(--gold)]">{t.kicker}</p>
            <h1 className="mt-2 max-w-xl font-serif text-4xl uppercase leading-[0.95] text-ink sm:text-5xl">
              {t.heroTitle}
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{t.heroBody}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <CreateQuizLink className="show-button is-selected inline-flex min-h-14 flex-1 items-center justify-center px-5 text-center text-lg font-bold" />
              <a href="#spela" className="show-button inline-flex min-h-14 flex-1 items-center justify-center px-5 text-center text-lg font-bold">
                {t.playSolo}
              </a>
            </div>
          </div>
        </MarqueeFrame>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm font-semibold">
          {[t.tenQuestions, t.fourChoices, t.serverScored, t.offlineReady].map((item) => (
            <li key={item} className="rounded-full border border-line bg-elev px-3 py-1.5">
              {item}
            </li>
          ))}
        </ul>
        <Link href="/live" className="mt-6 inline-flex text-sm font-semibold underline decoration-[var(--gold)] underline-offset-4">
          {t.liveNav}
        </Link>
        <details className="show-panel mt-8 max-w-md p-4">
          <summary className="cursor-pointer font-semibold">{t.scoringTitle}</summary>
          <p className="mt-3 text-sm leading-relaxed text-muted">{t.scoringBody}</p>
        </details>
      </section>

      <form id="spela" onSubmit={(event) => void start(event)} className={`show-panel p-5 ${tone.className}`}>
        <fieldset>
          <legend className="text-sm font-bold uppercase tracking-wide text-muted">{t.category}</legend>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {CATEGORIES.map((item) => {
              const selected = category === item;
              const style = CATEGORY_STYLE[item];
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(item)}
                  className={`show-board flex items-center gap-2 px-3 py-3 text-left text-sm font-semibold ${style.className} ${
                    item === "entertainment" ? "col-span-2" : ""
                  } ${selected ? "is-selected" : ""}`}
                >
                  <span className="cat-emoji" aria-hidden="true">
                    {style.emoji}
                  </span>
                  {t.categories[item]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-sm font-bold uppercase tracking-wide text-muted">{t.difficulty}</legend>
          <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label={t.difficulty}>
            {DIFFICULTIES.map((item) => {
              const selected = difficulty === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setDifficulty(item)}
                  className={`show-button px-2 py-2 ${selected ? "is-selected" : ""}`}
                >
                  <span className="block text-sm font-bold">{t.difficulties[item]}</span>
                  <span className={`mt-1 block text-xs ${selected ? "text-[#3a2a08]" : "text-muted"}`}>{t.shots[item]}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-line bg-bg px-3 py-3">
          <div>
            <p className="text-sm font-bold">{t.timer}</p>
            <p className="text-xs text-muted">{timed ? t.timerHelp : t.untimedHelp}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={timed}
            onClick={() => setTimed((value) => !value)}
            className={`relative h-8 w-14 shrink-0 rounded-full ${timed ? "bg-deep" : "bg-line"}`}
          >
            <span
              className={`absolute top-1 h-6 w-6 rounded-full bg-elev ${timed ? "left-7" : "left-1"}`}
            />
            <span className="sr-only">{t.timer}</span>
          </button>
        </div>

        {user ? (
          <p className="mt-4 text-sm text-muted">
            {t.playingAs} <span className="font-semibold text-ink">{user.name}</span>
            {user.isGuest && user.name !== t.guest ? ` (${t.guest})` : ""}
          </p>
        ) : (
          <label className="mt-4 block">
            <span className="text-sm font-bold">{t.nickname}</span>
            <input
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              maxLength={24}
              autoComplete="nickname"
              className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-base"
            />
            <span className="mt-1 block text-xs text-muted">{t.nicknameHint}</span>
          </label>
        )}

        {error ? (
          <div className="mt-4">
            <Alert>{errorText(t, error)}</Alert>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={!authReady || busy}
          className="mt-5 flex min-h-14 w-full items-center justify-center rounded-full bg-deep px-5 text-lg font-bold text-bg disabled:opacity-60"
        >
          {busy ? t.starting : t.startQuiz}
        </button>
      </form>
    </div>
  );
}
