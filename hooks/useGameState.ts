"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { StateView } from "@/lib/viewFor";

export function useGameState(code: string, token: string | null) {
  const [state, setState] = useState<StateView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchState = useCallback(async () => {
    if (!code) return;
    try {
      const res = await fetch(`/api/game/${code}/state`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error ?? `HTTP_${res.status}`);
        setState(null);
        return;
      }
      const data = (await res.json()) as StateView;
      setState(data);
      setError(null);
    } catch {
      setError("NETWORK_ERROR");
    } finally {
      setLoading(false);
    }
  }, [code, token]);

  useEffect(() => {
    fetchState();
    timer.current = setInterval(fetchState, 2000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [fetchState]);

  return { state, error, loading, refetch: fetchState };
}
