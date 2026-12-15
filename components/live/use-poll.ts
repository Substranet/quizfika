"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, api } from "@/lib/client-api";
import { BUZZER_HEADER } from "@/lib/live/constants";

export function usePoll<T>(url: string | null, token?: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);

  useEffect(() => {
    if (!url) return;
    let stop = false;
    let timer = 0;
    const load = async () => {
      const ticket = generation.current;
      try {
        const next = await api<T>(url, {
          headers: token ? { [BUZZER_HEADER]: token } : undefined,
        });
        if (stop || ticket !== generation.current) return;
        setData(next);
        setError(null);
      } catch (caught) {
        if (!stop && ticket === generation.current) {
          setError(caught instanceof ApiError ? caught.code : "REQUEST_FAILED");
        }
      }
      if (!stop) timer = window.setTimeout(() => void load(), 1000);
    };
    void load();
    return () => {
      stop = true;
      window.clearTimeout(timer);
    };
  }, [url, token]);

  const replace = useCallback((next: T) => {
    generation.current += 1;
    setData(next);
    setError(null);
  }, []);

  return { data, error, replace };
}
