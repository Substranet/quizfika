"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { MoonMark, SpeakerMark, SunMark } from "@/components/icons";
import { useApp } from "@/components/providers";
import { MarqueeFrame } from "@/components/show/marquee-frame";
import { ShowWordmark } from "@/components/show/wordmark";
import { api } from "@/lib/client-api";
import { createQuizHref } from "@/lib/safe-next";

export function SiteHeader() {
  const { messages: t, theme, toggleTheme, soundOn, toggleSound, user, refreshUser } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const hasAccount = Boolean(user && !user.isGuest);
  const createHref = createQuizHref(hasAccount);
  const links = [
    { href: createHref, label: t.createQuiz, current: pathname.startsWith("/skapa-konto") || pathname.startsWith("/live/quiz") },
    { href: "/live", label: t.liveNav, current: pathname === "/live" || pathname.startsWith("/live/rum") || pathname.startsWith("/live/spel") },
    { href: "/leaderboard", label: t.leaderboard, current: pathname === "/leaderboard" },
    { href: "/history", label: t.history, current: pathname === "/history" },
  ];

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
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
        <Link href="/" className="rounded-full">
          <MarqueeFrame compact>
            <ShowWordmark className="px-2 text-2xl" />
          </MarqueeFrame>
        </Link>
        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label={t.home}>
          {links.map((link) => {
            const prominent = link.href === createHref;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={link.current ? "page" : undefined}
                className={`rounded-full px-3 py-2 text-sm font-semibold ${
                  prominent
                    ? "bg-deep text-[#1c1404]"
                    : link.current
                      ? "bg-foam text-ink"
                      : "text-muted hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? t.soundOff : t.soundOn}
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-elev"
          >
            <SpeakerMark className="h-5 w-5" muted={!soundOn} />
          </button>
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
                {hasAccount ? (
                  <Link
                    href="/mitt-konto"
                    aria-current={pathname === "/mitt-konto" ? "page" : undefined}
                    className="px-2 text-sm font-semibold"
                  >
                    {t.myAccount}
                  </Link>
                ) : null}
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
                <Link href={createHref} className="rounded-full bg-deep px-3 py-2 text-sm font-semibold text-[#1c1404]">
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
              <Link
                key={link.href}
                href={link.href}
                aria-current={link.current ? "page" : undefined}
                className={`rounded-2xl px-3 py-3 font-semibold hover:bg-foam ${link.href === createHref ? "bg-deep text-[#1c1404]" : ""}`}
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                {hasAccount ? (
                  <Link href="/mitt-konto" className="rounded-2xl px-3 py-3 font-semibold">
                    {t.myAccount}
                  </Link>
                ) : null}
                <button type="button" onClick={() => void signOut()} className="rounded-2xl px-3 py-3 text-left font-semibold">
                  {t.signOut} ({user.name})
                </button>
              </>
            ) : (
              <>
                <Link href="/signin" className="rounded-2xl px-3 py-3 font-semibold">
                  {t.signIn}
                </Link>
                <Link href={createHref} className="rounded-2xl bg-deep px-3 py-3 font-semibold text-[#1c1404]">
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
