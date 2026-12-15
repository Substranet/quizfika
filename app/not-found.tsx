import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="font-serif text-4xl">That page is not on the tray.</h1>
      <p className="mt-3 text-lg text-muted">Den sidan finns inte på brickan.</p>
      <Link href="/" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-deep px-5 font-bold text-bg">
        Quizfika
      </Link>
    </div>
  );
}
