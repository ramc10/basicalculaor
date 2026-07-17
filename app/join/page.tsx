"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CodeInput } from "@/components/CodeInput";
import { apiPost, ApiClientError } from "@/lib/api";

export default function JoinPage() {
  const router = useRouter();
  const [step, setStep] = useState<"code" | "name">("code");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const prefill = new URLSearchParams(window.location.search).get("code");
    if (prefill && prefill.length === 4) {
      handleCode(prefill.toUpperCase());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCode(value: string) {
    setCode(value);
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/game/${value}/state`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error === "ROOM_NOT_FOUND" ? "No such room." : "Couldn't reach that room.");
        triggerShake();
        return;
      }
      setStep("name");
    } finally {
      setBusy(false);
    }
  }

  function triggerShake() {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const data = await apiPost<{ playerId: string }>(`/api/game/${code}/join`, { name });
      localStorage.setItem(`fm:${code.toUpperCase()}:playerId`, data.playerId);
      localStorage.setItem("fm:lastRoom", code.toUpperCase());
      router.push(`/play/${code.toUpperCase()}`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Something went wrong.");
      }
      triggerShake();
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      {step === "code" ? (
        <>
          <h1 className="font-display text-2xl text-ink">Enter the room code</h1>
          <div className="mt-8">
            <CodeInput onComplete={handleCode} shake={shake} />
          </div>
        </>
      ) : (
        <motion.form
          onSubmit={handleJoin}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex w-full max-w-xs flex-col items-center gap-4"
        >
          <h1 className="font-display text-2xl text-ink">Who are you?</h1>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 14))}
            placeholder="Your name"
            maxLength={14}
            className={`glass w-full rounded-card px-4 py-3 text-center text-ink outline-none focus:border-accent ${
              shake ? "animate-shake" : ""
            }`}
          />
          <button
            type="submit"
            disabled={busy || !name.trim()}
            className="w-full rounded-card bg-accent px-6 py-3 font-display text-lg text-white disabled:opacity-60"
          >
            {busy ? "Joining…" : "Join"}
          </button>
        </motion.form>
      )}

      {error && <p className="mt-6 text-sm text-accent">{error}</p>}
    </main>
  );
}
