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
import type { PublicUser } from "@/lib/types";

type Locale = "en" | "sv";
type Theme = "light" | "dark";

type AppContextValue = {
  locale: Locale;
  messages: Messages;
  setLocale: (locale: Locale) => void;
  theme: Theme;
  toggleTheme: () => void;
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

export function Providers({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const theme = useSyncExternalStore(subscribeTheme, readTheme, serverTheme);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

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

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    writeCookie("quizfika-locale", next);
    window.localStorage.setItem("quizfika-locale", next);
    document.documentElement.lang = next;
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    writeCookie("quizfika-theme", next);
    window.localStorage.setItem("quizfika-theme", next);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      messages: locale === "sv" ? sv : en,
      setLocale,
      theme,
      toggleTheme,
      user,
      authReady,
      refreshUser,
    }),
    [locale, setLocale, theme, toggleTheme, user, authReady, refreshUser],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside Providers");
  return value;
}
