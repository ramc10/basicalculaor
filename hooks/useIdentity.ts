"use client";

import { useCallback, useEffect, useState } from "react";

function keyFor(code: string, kind: "playerId" | "hostToken") {
  return `fm:${code.toUpperCase()}:${kind}`;
}

export function useIdentity(code: string) {
  const [playerId, setPlayerIdState] = useState<string | null>(null);
  const [hostToken, setHostTokenState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!code) return;
    setPlayerIdState(localStorage.getItem(keyFor(code, "playerId")));
    setHostTokenState(localStorage.getItem(keyFor(code, "hostToken")));
    setReady(true);
  }, [code]);

  const setPlayerId = useCallback(
    (id: string) => {
      localStorage.setItem(keyFor(code, "playerId"), id);
      localStorage.setItem("fm:lastRoom", code.toUpperCase());
      setPlayerIdState(id);
    },
    [code]
  );

  const setHostToken = useCallback(
    (token: string) => {
      localStorage.setItem(keyFor(code, "hostToken"), token);
      localStorage.setItem("fm:lastRoom", code.toUpperCase());
      setHostTokenState(token);
    },
    [code]
  );

  const token = hostToken ?? playerId ?? null;

  return { playerId, hostToken, token, setPlayerId, setHostToken, ready };
}

export function getLastRoom(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("fm:lastRoom");
}
