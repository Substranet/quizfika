export function SunMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <path
        d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.1 5.1l1.6 1.6M17.3 17.3l1.6 1.6M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M15.5 3.5a8 8 0 1 0 5 12.6A8.5 8.5 0 0 1 15.5 3.5z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SpeakerMark({ className, muted }: { className?: string; muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 10h3l4-3v10l-4-3H4z" fill="currentColor" />
      {muted ? (
        <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path
          d="M16 9.5a3 3 0 0 1 0 5M18.2 7.2a6 6 0 0 1 0 9.6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function CupMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="18" fill="currentColor" opacity="0.12" />
      <path
        d="M16 30h24a7 7 0 0 1 0 14H18a5 5 0 0 1-5-5v-6a3 3 0 0 1 3-3z"
        fill="currentColor"
      />
      <path
        d="M40 32h4a5 5 0 0 1 0 10h-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <path
        d="M24 16c1.4 2.4-1.4 3.2-.8 6M32 14c1.4 2.4-1.4 3.2-.8 6M40 16c1.4 2.4-1.4 3.2-.8 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
