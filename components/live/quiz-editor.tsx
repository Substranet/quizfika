"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { ConfirmDialog } from "@/components/live/confirm-dialog";
import { useApp } from "@/components/providers";
import { ApiError, api } from "@/lib/client-api";
import type { QuizDetail } from "@/lib/live/types";
import { errorText, fill } from "@/lib/messages";
import { DIFFICULTIES, type Difficulty } from "@/lib/types";

type Draft = {
  key: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  timeLimitSec: string;
};

const LETTERS = ["A", "B", "C", "D"];

function blank(): Draft {
  return {
    key: Math.random().toString(36).slice(2),
    prompt: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    timeLimitSec: "",
  };
}

export function QuizEditorRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <QuizEditor quizId={id} />;
}

export function QuizEditor({ quizId }: { quizId: string }) {
  const id = quizId;
  const creating = id === "ny";
  const { messages: t, user, authReady } = useApp();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [questions, setQuestions] = useState<Draft[]>([blank()]);
  const [loaded, setLoaded] = useState(creating);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const closeDialog = useCallback(() => {
    if (!busy) setConfirming(false);
  }, [busy]);

  useEffect(() => {
    if (creating || !user || user.isGuest) return;
    let ignore = false;
    api<QuizDetail>(`/api/live/quizzes/${id}`)
      .then((quiz) => {
        if (ignore) return;
        setTitle(quiz.title);
        setDifficulty(quiz.difficulty === "easy" || quiz.difficulty === "hard" ? quiz.difficulty : "medium");
        setQuestions(
          quiz.questions.map((question) => ({
            key: question.id,
            prompt: question.prompt,
            options: [
              question.options[0] ?? "",
              question.options[1] ?? "",
              question.options[2] ?? "",
              question.options[3] ?? "",
            ],
            correctIndex: question.correctIndex,
            timeLimitSec: question.timeLimitSec == null ? "" : String(question.timeLimitSec),
          })),
        );
        setLoaded(true);
      })
      .catch((caught: unknown) => {
        if (!ignore) {
          setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
          setLoaded(true);
        }
      });
    return () => {
      ignore = true;
    };
  }, [creating, id, user]);

  function update(index: number, patch: Partial<Draft>) {
    setQuestions((current) => current.map((question, item) => (item === index ? { ...question, ...patch } : question)));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setSaved(false);
    setError(null);
    try {
      const body = {
        title,
        difficulty,
        questions: questions.map((question) => ({
          prompt: question.prompt,
          options: question.options,
          correctIndex: question.correctIndex,
          timeLimitSec: question.timeLimitSec.trim() === "" ? null : Number(question.timeLimitSec),
        })),
      };
      const path = creating ? "/api/live/quizzes" : `/api/live/quizzes/${id}`;
      const savedQuiz = await api<QuizDetail>(path, { method: creating ? "POST" : "PUT", body: JSON.stringify(body) });
      setSaved(true);
      if (creating) router.replace(`/live/quiz/${savedQuiz.id}`);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
    } finally {
      setBusy(false);
    }
  }

  async function removeQuiz() {
    if (creating || busy) return;
    setBusy(true);
    try {
      await api(`/api/live/quizzes/${id}`, { method: "DELETE", body: "{}" });
      router.push("/live");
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
  if (!loaded) return <p className="px-4 py-16 text-center text-muted">{t.loading}</p>;

  return (
    <form onSubmit={(event) => void save(event)} className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/live" className="text-sm font-semibold text-[var(--gold)]">
        {t.live.back}
      </Link>
      <h1 className="mt-3 font-serif text-4xl uppercase">{creating ? t.live.newQuiz : t.live.edit}</h1>
      <p className="mt-2 text-sm text-muted">{t.live.createLead}</p>
      <p className="mt-1 text-sm text-muted">{t.live.scoringHint}</p>
      <label className="mt-5 block text-sm font-bold">
        {t.live.quizTitle}
        <input value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3" />
      </label>
      <label className="mt-4 block text-sm font-bold">
        {t.difficulty}
        <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Difficulty)} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3">
          {DIFFICULTIES.map((item) => (
            <option key={item} value={item}>
              {t.difficulties[item]}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-6 grid gap-4">
        {questions.map((question, index) => (
          <fieldset key={question.key} className="show-panel p-4">
            <legend className="font-serif text-xl uppercase">{fill(t.live.questionWord, { n: index + 1 })}</legend>
            <label className="mt-3 block text-sm font-bold">
              {t.live.prompt}
              <textarea value={question.prompt} onChange={(event) => update(index, { prompt: event.target.value })} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3" rows={2} />
            </label>
            <div className="mt-3 grid gap-2">
              {question.options.map((option, optionIndex) => (
                <div key={LETTERS[optionIndex]} className="grid grid-cols-[auto_1fr] items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${question.key}`}
                    checked={question.correctIndex === optionIndex}
                    onChange={() => update(index, { correctIndex: optionIndex })}
                    aria-label={`${t.live.markCorrect} ${LETTERS[optionIndex] ?? ""}`}
                  />
                  <label className="text-sm font-bold">
                    {fill(t.live.optionLabel, { letter: LETTERS[optionIndex] ?? "" })}
                    <input
                      value={option}
                      onChange={(event) => {
                        const options = [...question.options] as Draft["options"];
                        options[optionIndex] = event.target.value;
                        update(index, { options });
                      }}
                      className="mt-1 w-full rounded-2xl border border-line bg-bg px-3 py-2 font-normal"
                    />
                  </label>
                </div>
              ))}
            </div>
            <label className="mt-3 block text-sm font-bold">
              {t.live.perQuestionTime}
              <input
                value={question.timeLimitSec}
                inputMode="numeric"
                onChange={(event) => update(index, { timeLimitSec: event.target.value.replace(/\D/g, "").slice(0, 2) })}
                className="mt-2 w-32 rounded-2xl border border-line bg-bg px-3 py-2"
              />
              <span className="mt-1 block text-xs font-normal text-muted">{t.live.perQuestionTimeHelp}</span>
            </label>
            {questions.length > 1 ? (
              <button
                type="button"
                className="mt-3 text-sm font-semibold text-muted"
                onClick={() => setQuestions((current) => current.filter((item) => item.key !== question.key))}
              >
                {t.live.removeQuestion}
              </button>
            ) : null}
          </fieldset>
        ))}
      </div>
      <button type="button" className="mt-4 text-sm font-bold text-[var(--gold)]" onClick={() => setQuestions((current) => [...current, blank()])}>
        {t.live.addQuestion}
      </button>
      {error ? (
        <div className="mt-4">
          <Alert>{errorText(t, error)}</Alert>
        </div>
      ) : null}
      {saved ? <p className="mt-3 text-sm font-semibold text-[var(--gold)]">{t.live.saved}</p> : null}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="min-h-12 rounded-full bg-deep px-5 font-bold text-[#1c1404] disabled:opacity-50">
          {busy ? t.live.saving : t.live.saveQuiz}
        </button>
        {creating ? null : (
          <button type="button" onClick={() => setConfirming(true)} className="min-h-12 rounded-full border border-line px-4 font-semibold">
            {t.live.deleteQuiz}
          </button>
        )}
      </div>
      {confirming ? (
        <ConfirmDialog
          title={t.live.deleteQuizTitle}
          body={t.live.deleteQuizBody}
          confirmLabel={t.live.deleteGame}
          cancelLabel={t.live.cancel}
          busy={busy}
          onConfirm={() => void removeQuiz()}
          onCancel={closeDialog}
        />
      ) : null}
    </form>
  );
}
