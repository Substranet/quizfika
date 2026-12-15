import Link from "next/link";
import { en, sv } from "@/lib/messages";
import { siteLocale } from "@/lib/site";

export default function NotFound() {
  const t = siteLocale() === "sv" ? sv : en;
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <p className="text-4xl" aria-hidden="true">
        🥐
      </p>
      <h1 className="mt-3 font-serif text-4xl">{t.pageNotFound}</h1>
      <Link href="/" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-deep px-5 font-bold text-bg">
        {t.backHome}
      </Link>
    </div>
  );
}
