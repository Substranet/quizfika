export function Scoreboard({ value, label }: { value: number; label: string }) {
  const digits = String(Math.max(0, Math.round(value))).split("");
  return (
    <div className="scoreboard" role="img" aria-label={`${label} ${value}`}>
      {digits.map((digit, index) => (
        <span key={`${digit}-${index}`} className="scoreboard-digit" style={{ animationDelay: `${index * 70}ms` }}>
          {digit}
        </span>
      ))}
    </div>
  );
}
