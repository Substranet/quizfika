"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { api } from "@/lib/client-api";
import { en, sv, type Messages } from "@/lib/messages";
import type { SiteLocale } from "@/lib/site";
import { playTick } from "@/lib/sounds";
import type { PublicUser } from "@/lib/types";

type Theme = "light" | "dark";

type AppContextValue = {
  locale: SiteLocale;
  messages: Messages;
  theme: Theme;
  toggleTheme: () => void;
  soundOn: boolean;
  toggleSound: () => void;
  user: PublicUser | null;
  authReady: boolean;
  refreshUser: () => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

function subscribeTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function readTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function serverTheme(): Theme {
  return "light";
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
}

const SOUND_EVENT = "quizfika-sound-change";

function subscribeSound(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(SOUND_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(SOUND_EVENT, onStoreChange);
  };
}

function readSound(): boolean {
  try {
    return window.localStorage.getItem("quizfika-sound") === "on";
  } catch {
    return false;
  }
}

function serverSound(): boolean {
  return false;
}

export function Providers({
  initialLocale,
  children,
}: {
  initialLocale: SiteLocale;
  children: React.ReactNode;
}) {
  const locale = initialLocale;
  const theme = useSyncExternalStore(subscribeTheme, readTheme, serverTheme);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const soundOn = useSyncExternalStore(subscribeSound, readSound, serverSound);

  const refreshUser = useCallback(async () => {
    const data = await api<{ user: PublicUser | null }>("/api/auth/me");
    setUser(data.user);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    let ignore = false;
    api<{ user: PublicUser | null }>("/api/auth/me")
      .then((data) => {
        if (!ignore) setUser(data.user);
      })
      .catch(() => {
        if (!ignore) setUser(null);
      })
      .finally(() => {
        if (!ignore) setAuthReady(true);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    writeCookie("quizfika-theme", next);
    window.localStorage.setItem("quizfika-theme", next);
  }, []);

  const toggleSound = useCallback(() => {
    const next = !readSound();
    try {
      window.localStorage.setItem("quizfika-sound", next ? "on" : "off");
    } catch {
      /* ignore private-mode storage failures */
    }
    if (next) playTick();
    window.dispatchEvent(new Event(SOUND_EVENT));
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      messages: locale === "sv" ? sv : en,
      theme,
      toggleTheme,
      soundOn,
      toggleSound,
      user,
      authReady,
      refreshUser,
    }),
    [locale, theme, toggleTheme, soundOn, toggleSound, user, authReady, refreshUser],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside Providers");
  return value;
}
