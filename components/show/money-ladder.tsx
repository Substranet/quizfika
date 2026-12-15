export function MoneyLadder({
  total,
  currentIndex,
  earned,
  basePoints,
  label,
}: {
  total: number;
  currentIndex: number;
  earned: number[];
  basePoints: number;
  label: string;
}) {
  const steps = Array.from({ length: total }, (_, index) => index);
  return (
    <ol className="money-ladder" aria-label={label}>
      {steps.map((index) => {
        const current = index === currentIndex;
        const done = index < earned.length && !current;
        const points = index < earned.length ? earned[index] : basePoints;
        return (
          <li
            key={index}
            className={`ladder-step ${current ? "is-current" : ""} ${done ? "is-done" : ""}`}
            aria-current={current ? "step" : undefined}
          >
            <p className="font-serif text-xs tracking-wide text-muted">{index + 1}</p>
            <p className="ladder-points font-serif leading-none text-ink">{points}</p>
          </li>
        );
      })}
    </ol>
  );
}
