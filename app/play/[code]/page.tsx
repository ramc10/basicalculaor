"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useIdentity } from "@/hooks/useIdentity";
import { useGameState } from "@/hooks/useGameState";
import { apiPost, ApiClientError } from "@/lib/api";
import { LobbyCrowd } from "@/components/LobbyCrowd";
import { RoleCard } from "@/components/RoleCard";
import { VoteGrid } from "@/components/VoteGrid";
import { TallyBars } from "@/components/TallyBars";

export default function PlayPage({ params }: { params: { code: string } }) {
  const code = params.code.toUpperCase();
  const { playerId, ready } = useIdentity(code);
  const { state, error } = useGameState(code, playerId);
  const [voteError, setVoteError] = useState<string | null>(null);

  if (!ready) return null;

  if (!playerId) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-xl text-ink">You&apos;re not in this room yet.</p>
        <a href={`/join`} className="text-sm text-accent underline underline-offset-4">
          Join room {code}
        </a>
      </main>
    );
  }

  if (error === "ROOM_NOT_FOUND") {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <p className="font-display text-xl text-ink">This room has dissolved into the night.</p>
      </main>
    );
  }

  if (!state || !state.you) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <p className="text-sm text-muted">Loading…</p>
      </main>
    );
  }

  async function castVote(targetId: string) {
    setVoteError(null);
    try {
      await apiPost(`/api/game/${code}/vote`, { targetId }, playerId);
    } catch (err) {
      setVoteError(err instanceof ApiClientError ? err.message : "Couldn't cast vote.");
    }
  }

  if (state.status === "lobby") {
    return (
      <main className="flex min-h-dvh flex-col items-center gap-8 px-6 py-10">
        <p className="font-display text-2xl text-ink">
          You&apos;re in, <span className="text-accent">{state.you.name}</span>.
        </p>
        <motion.div
          animate={{ scale: [1, 1.03, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="glass flex h-24 w-24 items-center justify-center rounded-full"
        >
          <span className="text-3xl">🎭</span>
        </motion.div>
        <p className="text-sm text-muted">Waiting for the God to deal…</p>
        <LobbyCrowd players={state.players} />
      </main>
    );
  }

  const isDead = !state.you.alive;

  return (
    <main
      className={`mx-auto flex min-h-dvh max-w-md flex-col items-center gap-8 px-6 py-10 ${
        isDead ? "grayscale" : ""
      }`}
    >
      {isDead && (
        <div className="text-center">
          <p className="font-display text-2xl text-ink">You are dead.</p>
          <p className="text-sm text-muted">Watching from the grave 👻</p>
        </div>
      )}

      <RoleCard role={state.you.role} mafiaTeammates={state.mafiaTeammates} />

      {state.status === "playing" && (
        <p className="text-center text-sm text-muted">
          🌙 Night / ☀️ Discussion — keep your eyes on the table.
        </p>
      )}

      {state.status === "voting" && state.vote && (
        <div className="w-full">
          <p className="mb-3 text-center text-sm text-muted">
            {state.vote.castCount}/{state.vote.aliveCount} have voted
          </p>
          <VoteGrid
            players={state.players}
            selfId={state.you.id}
            selectedId={state.vote.yourVote}
            onSelect={castVote}
            disabled={isDead}
          />
          {voteError && <p className="mt-3 text-center text-sm text-accent">{voteError}</p>}
        </div>
      )}

      {state.status === "tally" && state.tally && (
        <div className="w-full">
          <TallyBars players={state.players} counts={state.tally.counts} suggestedId={state.tally.suggested} />
          <p className="mt-3 text-center text-sm text-muted">The God is deciding…</p>
        </div>
      )}

      {state.status === "ended" && (
        <p className="text-center font-display text-xl text-ink">
          Game over — ask the God who won 😉
        </p>
      )}
    </main>
  );
}
