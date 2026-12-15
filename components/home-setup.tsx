"use client";

import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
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
    <div className="relative mx-auto grid max-w-5xl items-start gap-8 px-4 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:py-14">
      <div className="pointer-events-none absolute -left-2 top-6 hidden select-none text-5xl md:block" aria-hidden="true">
        <span className="floaty inline-block">🥐</span>
      </div>
      <div className="pointer-events-none absolute right-[42%] top-2 hidden select-none text-4xl md:block" aria-hidden="true">
        <span className="floaty-delayed inline-block">☕</span>
        <span className="steam ml-3 inline-block text-2xl text-caramel">~</span>
      </div>
      <section>
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-deep">{t.kicker}</p>
        <h1 className="mt-3 max-w-xl font-serif text-5xl leading-[1.05] text-ink sm:text-6xl">
          {t.heroTitle}
        </h1>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{t.heroBody}</p>
        <ul className="mt-6 flex flex-wrap gap-2 text-sm font-semibold">
          {[t.tenQuestions, t.fourChoices, t.serverScored, t.offlineReady].map((item) => (
            <li key={item} className="rounded-full border border-line bg-elev px-3 py-1.5">
              {item}
            </li>
          ))}
        </ul>
        <details className="mt-8 max-w-md rounded-3xl border border-line bg-elev/80 p-4">
          <summary className="cursor-pointer font-semibold">{t.scoringTitle}</summary>
          <p className="mt-3 text-sm leading-relaxed text-muted">{t.scoringBody}</p>
        </details>
      </section>

      <form
        onSubmit={(event) => void start(event)}
        className={`rounded-[2rem] border border-line bg-elev p-5 shadow-[var(--shadow)] ${tone.className}`}
      >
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
                  className={`cat-card flex min-h-16 items-center gap-2 rounded-2xl border px-3 py-3 text-left text-sm font-semibold ${style.className} ${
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
                  className={`min-h-16 rounded-2xl border px-2 py-2 ${
                    selected ? "border-caramel bg-foam ring-2 ring-caramel" : "border-line bg-bg"
                  }`}
                >
                  <span className="block text-sm font-bold">{t.difficulties[item]}</span>
                  <span className="mt-1 block text-xs text-muted">{t.shots[item]}</span>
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
