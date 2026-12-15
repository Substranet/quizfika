"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import { ApiError, api } from "@/lib/client-api";
import type { QuizSummary } from "@/lib/live/types";
import { errorText } from "@/lib/messages";
import { CATEGORIES, DIFFICULTIES, type Category, type Difficulty } from "@/lib/types";

export function HostHub() {
  const { messages: t, user, authReady } = useApp();
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [source, setSource] = useState<"bank" | "quiz">("bank");
  const [category, setCategory] = useState<Category>("general");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [count, setCount] = useState(10);
  const [seconds, setSeconds] = useState(20);
  const [quizId, setQuizId] = useState("");
  const [quizzes, setQuizzes] = useState<QuizSummary[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const host = Boolean(user && !user.isGuest);

  useEffect(() => {
    if (!host) return;
    let ignore = false;
    api<QuizSummary[]>("/api/live/quizzes")
      .then((rows) => {
        if (!ignore) {
          setQuizzes(rows);
          setQuizId((current) => current || rows[0]?.id || "");
        }
      })
      .catch(() => {
        if (!ignore) setQuizzes([]);
      });
    return () => {
      ignore = true;
    };
  }, [host]);

  function goJoin(event: React.FormEvent) {
    event.preventDefault();
    const next = pin.trim();
    if (!/^\d{6}$/.test(next)) {
      setError("PIN_NOT_FOUND");
      return;
    }
    router.push(`/spela/${next}`);
  }

  async function openRoom(event: React.FormEvent) {
    event.preventDefault();
    if (!host || busy) return;
    setBusy(true);
    setError(null);
    try {
      const body =
        source === "quiz"
          ? { source, quizId, defaultTimeSec: seconds }
          : { source, category, difficulty, count, defaultTimeSec: seconds };
      const room = await api<{ pin: string }>("/api/live/rooms", {
        method: "POST",
        body: JSON.stringify(body),
      });
      router.push(`/live/rum/${room.pin}`);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-2">
      <MarqueeFrame>
        <form onSubmit={goJoin} className="px-5 py-7 sm:px-8">
          <p className="font-serif text-sm uppercase tracking-[0.18em] text-[var(--gold)]">{t.live.pin}</p>
          <h1 className="mt-2 font-serif text-4xl uppercase">{t.live.hubTitle}</h1>
          <p className="mt-2 text-muted">{t.live.joinLead}</p>
          <label className="mt-5 block text-sm font-bold">
            {t.live.pin}
            <input
              inputMode="numeric"
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 6))}
              className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3 font-serif text-3xl tracking-[0.2em]"
            />
          </label>
          <button type="submit" className="mt-4 min-h-12 rounded-full bg-deep px-5 font-bold text-[#1c1404]">
            {t.live.join}
          </button>
        </form>
      </MarqueeFrame>

      <section className="show-panel p-5">
        <h2 className="font-serif text-3xl uppercase">{t.liveNav}</h2>
        {!authReady ? <p className="mt-3 text-muted">{t.loading}</p> : null}
        {authReady && !host ? (
          <div className="mt-4">
            <p className="text-muted">{user?.isGuest ? t.live.guestHost : t.live.hostLead}</p>
            <Link href="/signin" className="mt-4 inline-flex min-h-12 items-center rounded-full bg-deep px-5 font-bold text-[#1c1404]">
              {t.live.signInToHost}
            </Link>
          </div>
        ) : null}
        {host ? (
          <form onSubmit={(event) => void openRoom(event)} className="mt-4 grid gap-4">
            <p className="text-sm text-muted">{t.live.hostLead}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className={`show-button ${source === "bank" ? "is-selected" : ""}`} onClick={() => setSource("bank")}>
                {t.live.fromBank}
              </button>
              <button type="button" className={`show-button ${source === "quiz" ? "is-selected" : ""}`} onClick={() => setSource("quiz")}>
                {t.live.fromQuiz}
              </button>
            </div>
            {source === "bank" ? (
              <>
                <label className="text-sm font-bold">
                  {t.category}
                  <select value={category} onChange={(event) => setCategory(event.target.value as Category)} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3">
                    {CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {t.categories[item]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-bold">
                  {t.difficulty}
                  <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3">
                    {DIFFICULTIES.map((item) => (
                      <option key={item} value={item}>
                        {t.difficulties[item]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm font-bold">
                  {t.live.questionCount}
                  <input type="number" min={1} max={30} value={count} onChange={(event) => setCount(Number(event.target.value))} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3" />
                </label>
              </>
            ) : (
              <label className="text-sm font-bold">
                {t.live.myQuizzes}
                <select value={quizId} onChange={(event) => setQuizId(event.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3">
                  {(quizzes ?? []).map((quiz) => (
                    <option key={quiz.id} value={quiz.id}>
                      {quiz.title} ({quiz.questionCount})
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="text-sm font-bold">
              {t.live.secondsEach}
              <input type="number" min={5} max={90} value={seconds} onChange={(event) => setSeconds(Number(event.target.value))} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3" />
              <span className="mt-1 block text-xs font-normal text-muted">{t.live.secondsHelp}</span>
            </label>
            {error ? <Alert>{errorText(t, error)}</Alert> : null}
            <button type="submit" disabled={busy || (source === "quiz" && !quizId)} className="min-h-12 rounded-full bg-deep font-bold text-[#1c1404] disabled:opacity-50">
              {busy ? t.live.opening : t.live.openRoom}
            </button>
            <div className="flex flex-wrap gap-3 text-sm font-semibold">
              <Link href="/live/quiz/ny" className="text-[var(--gold)]">
                {t.live.newQuiz}
              </Link>
              <Link href="/live/spel" className="text-[var(--gold)]">
                {t.live.myGames}
              </Link>
            </div>
            <div>
              <h3 className="font-serif text-xl uppercase">{t.live.myQuizzes}</h3>
              {quizzes && quizzes.length === 0 ? <p className="mt-2 text-sm text-muted">{t.live.emptyQuizzes}</p> : null}
              <ul className="mt-2 grid gap-2">
                {(quizzes ?? []).map((quiz) => (
                  <li key={quiz.id}>
                    <Link href={`/live/quiz/${quiz.id}`} className="flex items-center justify-between rounded-xl border border-line px-3 py-2">
                      <span className="font-semibold">{quiz.title}</span>
                      <span className="text-sm text-muted">{t.live.edit}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </form>
        ) : null}
      </section>
    </div>
  );
}
