export type PodiumEntry = {
  id: string;
  rank: number;
  name: string;
  score: number;
  detail?: string;
  highlight?: boolean;
};

const MEDALS = ["", "🥇", "🥈", "🥉"];

export function Podium({ entries, label }: { entries: PodiumEntry[]; label: string }) {
  const top = entries.slice(0, 3);
  if (top.length === 0) return null;
  if (top.length < 3) {
    return (
      <ul className="mt-6 grid gap-3 sm:grid-cols-2" aria-label={label}>
        {top.map((entry) => (
          <li key={entry.id} className={`show-panel p-4 ${entry.highlight ? "ring-2 ring-[var(--gold)]" : ""}`}>
            <p className="text-2xl" aria-hidden="true">
              {MEDALS[entry.rank] ?? `#${entry.rank}`}
            </p>
            <p className="mt-1 truncate text-lg font-bold">{entry.name}</p>
            <p className="font-serif text-4xl text-[var(--gold)]">{entry.score}</p>
            {entry.detail ? <p className="text-sm text-muted">{entry.detail}</p> : null}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ol className="podium-stage mt-8" aria-label={label}>
      {top.map((entry) => {
        const place = entry.rank === 1 ? "first" : entry.rank === 2 ? "second" : "third";
        return (
          <li key={entry.id} className={`podium-slot ${place}`}>
            <div className={`podium-block ${entry.highlight ? "ring-2 ring-[var(--gold)]" : ""}`}>
              <p className="text-3xl" aria-hidden="true">
                {MEDALS[entry.rank]}
              </p>
              <p className="mt-1 truncate font-bold">{entry.name}</p>
              <p className="font-serif text-3xl text-[var(--gold)]">{entry.score}</p>
              {entry.detail ? <p className="text-xs text-muted">{entry.detail}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
