"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Alert } from "@/components/alert";
import { useApp } from "@/components/providers";
import { ApiError, api } from "@/lib/client-api";
import { formatDuration, formatWhen } from "@/lib/format";
import { errorText } from "@/lib/messages";
import type { Messages } from "@/lib/messages";
import { CATEGORIES, DIFFICULTIES, isCategory, isDifficulty, type LeaderboardRow } from "@/lib/types";

export function LeaderboardView() {
  const { messages: t, locale } = useApp();
  const params = useSearchParams();
  const router = useRouter();
  const category = params.get("category") ?? "";
  const difficulty = params.get("difficulty") ?? "";
  const [snapshot, setSnapshot] = useState<{
    key: string;
    rows: LeaderboardRow[];
    error: string | null;
  } | null>(null);
  const filterKey = `${category}|${difficulty}`;
  const loading = snapshot?.key !== filterKey;
  const rows = snapshot?.key === filterKey ? snapshot.rows : [];
  const error = snapshot?.key === filterKey ? snapshot.error : null;

  useEffect(() => {
    const query = new URLSearchParams();
    if (isCategory(category)) query.set("category", category);
    if (isDifficulty(difficulty)) query.set("difficulty", difficulty);
    let ignore = false;
    api<{ rows: LeaderboardRow[] }>(`/api/leaderboard?${query.toString()}`)
      .then((data) => {
        if (!ignore) setSnapshot({ key: filterKey, rows: data.rows, error: null });
      })
      .catch((caught: unknown) => {
        if (!ignore) {
          setSnapshot({
            key: filterKey,
            rows: [],
            error: caught instanceof ApiError ? caught.code : "REQUEST_FAILED",
          });
        }
      });
    return () => {
      ignore = true;
    };
  }, [category, difficulty, filterKey]);

  function update(nextCategory: string, nextDifficulty: string) {
    const query = new URLSearchParams();
    if (nextCategory) query.set("category", nextCategory);
    if (nextDifficulty) query.set("difficulty", nextDifficulty);
    const suffix = query.size ? `?${query.toString()}` : "";
    router.replace(`/leaderboard${suffix}`);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-serif text-4xl text-ink sm:text-5xl">{t.leaderboard}</h1>
      <div className="mt-6 grid gap-4">
        <FilterRow
          label={t.filterCategory}
          value={isCategory(category) ? category : ""}
          options={CATEGORIES.map((item) => ({ id: item, label: t.categories[item] }))}
          allLabel={t.all}
          onChange={(value) => update(value, isDifficulty(difficulty) ? difficulty : "")}
        />
        <FilterRow
          label={t.filterDifficulty}
          value={isDifficulty(difficulty) ? difficulty : ""}
          options={DIFFICULTIES.map((item) => ({ id: item, label: t.difficulties[item] }))}
          allLabel={t.all}
          onChange={(value) => update(isCategory(category) ? category : "", value)}
        />
      </div>
      {(category || difficulty) && rows.length === 0 && !loading ? (
        <button type="button" onClick={() => update("", "")} className="mt-4 text-sm font-bold underline">
          {t.clearFilters}
        </button>
      ) : null}
      {error ? (
        <div className="mt-4">
          <Alert>{errorText(t, error)}</Alert>
        </div>
      ) : null}
      {loading ? <p className="mt-8 text-muted">{t.loadingBoard}</p> : null}
      {!loading && rows.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-dashed border-line bg-elev px-4 py-10 text-center text-muted">
          {category || difficulty ? t.emptyFilter : t.emptyLeaderboard}
        </p>
      ) : null}
      {rows.length > 0 ? (
        <>
          <Podium rows={rows.slice(0, 3)} messages={t} />
          {rows.length > 3 ? (
          <ul className="mt-6 grid gap-3 md:hidden">
            {rows.slice(3).map((row) => (
              <li
                key={`${row.rank}-${row.name}-${row.completedAt}`}
                className={`rounded-3xl border border-line p-4 ${row.isYou ? "bg-foam" : "bg-elev"}`}
              >
                <p className="text-sm font-bold text-muted">#{row.rank}</p>
                <p className="text-lg font-bold">
                  {row.name} {row.isYou ? `(${t.you})` : ""} {row.isGuest && row.name !== t.guest ? `· ${t.guest}` : ""}
                </p>
                <p className="mt-1 font-serif text-3xl">{row.score}</p>
                <p className="text-sm text-muted">
                  {t.categories[row.category]} · {t.difficulties[row.difficulty]} · {row.correctCount}/10 ·{" "}
                  {formatDuration(row.totalTimeMs)} · {formatWhen(row.completedAt, locale)}
                </p>
              </li>
            ))}
          </ul>
          ) : null}
          {rows.length > 3 ? (
          <div className="mt-6 hidden overflow-x-auto rounded-3xl border border-line bg-elev md:block">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">{t.leaderboard}</caption>
              <thead className="text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">{t.rank}</th>
                  <th className="px-4 py-3 font-semibold">{t.player}</th>
                  <th className="px-4 py-3 font-semibold">{t.category}</th>
                  <th className="px-4 py-3 font-semibold">{t.score}</th>
                  <th className="px-4 py-3 font-semibold">{t.correct}</th>
                  <th className="px-4 py-3 font-semibold">{t.time}</th>
                  <th className="px-4 py-3 font-semibold">{t.date}</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(3).map((row) => (
                  <tr key={`${row.rank}-${row.name}-${row.completedAt}`} className={row.isYou ? "bg-foam" : undefined}>
                    <td className="px-4 py-3 font-bold">{row.rank}</td>
                    <td className="px-4 py-3">
                      {row.name}
                      {row.isYou ? ` (${t.you})` : ""}
                      {row.isGuest && row.name !== t.guest ? ` · ${t.guest}` : ""}
                    </td>
                    <td className="px-4 py-3">
                      {t.categories[row.category]} · {t.difficulties[row.difficulty]}
                    </td>
                    <td className="px-4 py-3 font-bold">{row.score}</td>
                    <td className="px-4 py-3">{row.correctCount}/10</td>
                    <td className="px-4 py-3">{formatDuration(row.totalTimeMs)}</td>
                    <td className="px-4 py-3">{formatWhen(row.completedAt, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function Podium({ rows, messages: t }: { rows: LeaderboardRow[]; messages: Messages }) {
  if (rows.length === 0) return null;
  if (rows.length < 3) {
    return (
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <li
            key={`${row.rank}-${row.name}-${row.completedAt}`}
            className={`rounded-3xl border p-4 ${row.isYou ? "border-caramel bg-foam" : "border-line bg-elev"}`}
          >
            <p className="text-2xl" aria-hidden="true">
              {row.rank === 1 ? "🥇" : "🥈"}
            </p>
            <p className="mt-1 text-lg font-bold">
              {row.name}
              {row.isYou ? ` (${t.you})` : ""}
            </p>
            <p className="font-serif text-4xl">{row.score}</p>
            <p className="text-sm text-muted">
              {t.categories[row.category]} · {t.difficulties[row.difficulty]}
            </p>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ol className="podium mt-8">
      {rows.map((row) => {
        const place = row.rank === 1 ? "first" : row.rank === 2 ? "second" : "third";
        return (
          <li key={`${row.rank}-${row.name}-${row.completedAt}`} className={`podium-slot ${place}`}>
            <div
              className={`podium-block border ${row.isYou ? "border-caramel bg-foam" : "border-line bg-elev"}`}
              style={row.rank === 1 ? { background: "color-mix(in srgb, var(--caramel) 18%, var(--elev))" } : undefined}
            >
              <p className="text-3xl" aria-hidden="true">
                {row.rank === 1 ? "🥇" : row.rank === 2 ? "🥈" : "🥉"}
              </p>
              <p className="mt-1 truncate font-bold">
                {row.name}
                {row.isYou ? ` (${t.you})` : ""}
              </p>
              <p className="font-serif text-3xl">{row.score}</p>
              <p className="text-xs text-muted">
                {t.categories[row.category]} · {t.difficulties[row.difficulty]}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function FilterRow({
  label,
  value,
  options,
  allLabel,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<{ id: string; label: string }>;
  allLabel: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-bold text-muted">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        <FilterButton pressed={value === ""} onClick={() => onChange("")}>
          {allLabel}
        </FilterButton>
        {options.map((option) => (
          <FilterButton key={option.id} pressed={value === option.id} onClick={() => onChange(option.id)}>
            {option.label}
          </FilterButton>
        ))}
      </div>
    </fieldset>
  );
}

function FilterButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`min-h-10 rounded-full border px-3 py-2 text-sm font-semibold ${
        pressed ? "border-caramel bg-foam" : "border-line bg-elev"
      }`}
    >
      {children}
    </button>
  );
}
