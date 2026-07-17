"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { getLastRoom } from "@/hooks/useIdentity";

export default function LandingPage() {
  const router = useRouter();
  const [lastRoom, setLastRoom] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    setLastRoom(getLastRoom());
  }, []);

  async function createGame() {
    setCreating(true);
    try {
      const res = await fetch("/api/game", { method: "POST", body: JSON.stringify({}) });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem(`fm:${data.code}:hostToken`, data.hostToken);
        localStorage.setItem("fm:lastRoom", data.code);
        router.push(`/host/${data.code}`);
      }
    } finally {
      setCreating(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <motion.h1
        initial={{ letterSpacing: "0.6em", opacity: 0 }}
        animate={{ letterSpacing: "0.05em", opacity: 1 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="font-display text-4xl text-ink text-glow-accent sm:text-6xl"
      >
        FACELESS MAFIA
      </motion.h1>
      <p className="mt-4 text-sm uppercase tracking-widest text-muted">Trust no one.</p>

      <div className="mt-12 flex w-full max-w-xs flex-col gap-4">
        <button
          onClick={createGame}
          disabled={creating}
          className="rounded-card bg-accent px-6 py-4 font-display text-lg text-white shadow-glow transition-opacity disabled:opacity-60"
        >
          {creating ? "Creating…" : "Create a game"}
        </button>
        <button
          onClick={() => router.push("/join")}
          className="glass rounded-card px-6 py-4 font-display text-lg text-ink"
        >
          Join a game
        </button>
      </div>

      {lastRoom && (
        <button
          onClick={() => router.push(`/play/${lastRoom}`)}
          className="mt-8 text-xs text-muted underline underline-offset-4"
        >
          Rejoin room {lastRoom}?
        </button>
      )}

      <p className="mt-16 max-w-sm text-xs text-muted">
        No accounts. No downloads. Rooms self-destruct in 24h.
      </p>
    </main>
  );
}
