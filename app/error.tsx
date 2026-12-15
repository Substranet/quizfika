"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-serif text-4xl">Something went wrong</h1>
      <p className="mt-2 text-muted">Något gick snett.</p>
      <button type="button" onClick={reset} className="mt-6 min-h-12 rounded-full bg-deep px-5 font-bold text-bg">
        Try again
      </button>
    </div>
  );
}
