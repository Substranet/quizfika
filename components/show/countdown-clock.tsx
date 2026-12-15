export function CountdownClock({
  seconds,
  ratio,
  urgent = false,
  label,
}: {
  seconds: number;
  ratio: number;
  urgent?: boolean;
  label: string;
}) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className={`countdown-clock ${urgent ? "urgent" : ""}`} role="timer" aria-label={label}>
      <svg viewBox="0 0 72 72" className="absolute h-[6.5rem] w-[6.5rem] -rotate-90" aria-hidden="true">
        <circle cx="36" cy="36" r={radius} className="fill-none stroke-line" strokeWidth="4" />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke={urgent ? "#ff8ea0" : "#f0c14d"}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - Math.max(0, Math.min(1, ratio)))}
        />
      </svg>
      <span className="countdown-value" aria-hidden="true">
        {seconds}
      </span>
    </div>
  );
}
