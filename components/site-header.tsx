"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CupMark, MoonMark, SunMark } from "@/components/icons";
import { useApp } from "@/components/providers";
import { api } from "@/lib/client-api";

const links = [
  { href: "/leaderboard" as const, key: "leaderboard" as const },
  { href: "/history" as const, key: "history" as const },
];

export function SiteHeader() {
  const { messages: t, locale, setLocale, theme, toggleTheme, user, refreshUser } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  async function signOut() {
    await api("/api/auth/signout", { method: "POST", body: "{}" });
    await refreshUser();
    setOpenPath(null);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-bg/85 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-deep focus:px-4 focus:py-2 focus:text-bg"
      >
        {t.skip}
      </a>
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-serif text-2xl font-semibold text-ink">
          <CupMark className="h-10 w-10 text-deep" />
          Quizfika
        </Link>
        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label={t.home}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={`rounded-full px-3 py-2 text-sm font-semibold ${
                pathname === link.href ? "bg-foam text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {t[link.key]}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <div className="flex rounded-full border border-line bg-elev p-0.5" role="group" aria-label={t.language}>
            <button
              type="button"
              aria-pressed={locale === "en"}
              onClick={() => setLocale("en")}
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${locale === "en" ? "bg-deep text-bg" : "text-muted"}`}
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={locale === "sv"}
              onClick={() => setLocale("sv")}
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${locale === "sv" ? "bg-deep text-bg" : "text-muted"}`}
            >
              SV
            </button>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t.themeToLight : t.themeToDark}
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-elev text-sm"
          >
            {theme === "dark" ? <SunMark className="h-5 w-5" /> : <MoonMark className="h-5 w-5" />}
          </button>
          <div className="hidden items-center gap-2 sm:flex">
            {user ? (
              <>
                <span className="max-w-32 truncate text-sm font-semibold" title={user.name}>
                  {user.name}
                </span>
                <button type="button" onClick={() => void signOut()} className="text-sm font-semibold text-muted">
                  {t.signOut}
                </button>
              </>
            ) : (
              <>
                <Link href="/signin" className="px-2 text-sm font-semibold text-muted">
                  {t.signIn}
                </Link>
                <Link href="/signup" className="rounded-full bg-deep px-3 py-2 text-sm font-semibold text-bg">
                  {t.signUp}
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-elev md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpenPath(open ? null : pathname)}
          >
            <span className="sr-only">{open ? t.close : t.menu}</span>
            <span aria-hidden="true">{open ? "×" : "☰"}</span>
          </button>
        </div>
      </div>
      {open ? (
        <div id="mobile-nav" className="border-t border-line px-4 py-3 md:hidden">
          <nav className="grid gap-1" aria-label={t.menu}>
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-2xl px-3 py-3 font-semibold hover:bg-foam">
                {t[link.key]}
              </Link>
            ))}
            {user ? (
              <button type="button" onClick={() => void signOut()} className="rounded-2xl px-3 py-3 text-left font-semibold">
                {t.signOut} ({user.name})
              </button>
            ) : (
              <>
                <Link href="/signin" className="rounded-2xl px-3 py-3 font-semibold">
                  {t.signIn}
                </Link>
                <Link href="/signup" className="rounded-2xl bg-deep px-3 py-3 font-semibold text-bg">
                  {t.signUp}
                </Link>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
