export function Standings({
  title,
  rows,
  youLabel,
}: {
  title: string;
  rows: { rank: number; playerId?: string; nickname: string; score: number; you?: boolean }[];
  youLabel: string;
}) {
  if (rows.length === 0) return null;
  return (
    <section className="show-panel mt-4 p-4" aria-label={title}>
      <h2 className="font-serif text-2xl uppercase tracking-wide">{title}</h2>
      <ol className="mt-3 grid gap-2">
        {rows.map((row) => (
          <li
            key={row.playerId ?? `${row.rank}-${row.nickname}`}
            className="flex items-center gap-3 rounded-xl border border-line px-3 py-2"
          >
            <span className="w-8 font-serif text-xl text-[var(--gold)]">{row.rank}</span>
            <span className="min-w-0 flex-1 truncate font-semibold">
              {row.nickname}
              {row.you ? <span className="ml-2 text-xs uppercase tracking-wide text-[var(--gold)]">{youLabel}</span> : null}
            </span>
            <span className="font-serif text-2xl">{row.score}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
