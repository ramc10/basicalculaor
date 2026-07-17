"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { useIdentity } from "@/hooks/useIdentity";
import { useGameState } from "@/hooks/useGameState";
import { apiPost, ApiClientError } from "@/lib/api";
import { recommendedMafia } from "@/lib/balance";
import { LobbyCrowd } from "@/components/LobbyCrowd";
import { BalanceMeter } from "@/components/BalanceMeter";
import { Stepper } from "@/components/Stepper";
import { EvidenceBoard } from "@/components/EvidenceBoard";
import { TallyBars } from "@/components/TallyBars";

export default function HostPage({ params }: { params: { code: string } }) {
  const code = params.code.toUpperCase();
  const { hostToken, ready } = useIdentity(code);
  const { state, error } = useGameState(code, hostToken);
  const [copied, setCopied] = useState(false);
  const touchedConfig = useRef(false);
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  // Auto-recommend role counts as players join, until the God manually adjusts.
  useEffect(() => {
    if (!hostToken || !state || state.status !== "lobby" || touchedConfig.current) return;
    const mafia = recommendedMafia(state.playerCount);
    if (state.config && state.config.mafia === mafia && state.config.doctor === 1 && state.config.police === 1) {
      return;
    }
    apiPost(`/api/game/${code}/config`, { mafia, doctor: 1, police: 1 }, hostToken).catch(() => {});
  }, [state?.playerCount, state?.status, hostToken, code]);

  if (!ready) return null;

  if (!hostToken) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-xl text-ink">This device isn&apos;t recognized as the God of this room.</p>
        <a href="/join" className="text-sm text-accent underline underline-offset-4">
          Join as a player instead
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

  if (!state) {
    return (
      <main className="flex min-h-dvh items-center justify-center">
        <p className="text-sm text-muted">Loading…</p>
      </main>
    );
  }

  async function updateConfig(patch: Partial<{ mafia: number; doctor: number; police: number }>) {
    touchedConfig.current = true;
    await apiPost(`/api/game/${code}/config`, patch, hostToken).catch(() => {});
  }

  async function deal() {
    try {
      await apiPost(`/api/game/${code}/assign`, {}, hostToken);
    } catch (err) {
      alert(err instanceof ApiClientError ? err.message : "Couldn't deal roles.");
    }
  }

  if (state.status === "lobby") {
    const config = state.config ?? { mafia: 1, doctor: 1, police: 1 };
    const villagers = state.villagers ?? Math.max(0, state.playerCount - config.mafia - config.doctor - config.police);
    const canDeal = state.playerCount >= 4 && config.mafia + config.doctor + config.police <= state.playerCount;
    const joinUrl = baseUrl ? `${baseUrl}/join?code=${code}` : "";

    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center gap-8 px-6 py-10">
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={() => {
              navigator.clipboard?.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="font-display text-6xl tracking-[0.15em] text-ink"
          >
            {code}
          </button>
          <p className="text-xs text-muted">{copied ? "Copied!" : "Tap to copy"}</p>
          {joinUrl && (
            <div className="glass rounded-card p-3">
              <QRCodeSVG value={joinUrl} size={140} bgColor="transparent" fgColor="#F4F4F5" />
            </div>
          )}
        </div>

        <div className="w-full">
          <p className="mb-2 text-sm text-muted">{state.playerCount} in the room</p>
          <LobbyCrowd players={state.players} />
        </div>

        <div className="glass w-full rounded-card p-5">
          <h2 className="mb-3 font-display text-lg text-ink">Roles</h2>
          <Stepper label="Mafia" value={config.mafia} onChange={(v) => updateConfig({ mafia: v })} min={1} />
          <Stepper label="Doctor" value={config.doctor} onChange={(v) => updateConfig({ doctor: v })} />
          <Stepper label="Police" value={config.police} onChange={(v) => updateConfig({ police: v })} />
          <p className="mt-2 text-sm text-muted">Villagers: {villagers}</p>
          <div className="mt-4">
            <BalanceMeter playerCount={state.playerCount} mafia={config.mafia} />
          </div>
        </div>

        <button
          onClick={deal}
          disabled={!canDeal}
          className="w-full rounded-card bg-accent px-6 py-4 font-display text-lg text-white shadow-glow disabled:opacity-40"
        >
          Deal the roles
        </button>
        {!canDeal && (
          <p className="-mt-4 text-xs text-muted">
            {state.playerCount < 4 ? "Need at least 4 players." : "Too many special roles for this many players."}
          </p>
        )}
      </main>
    );
  }

  return <GodView code={code} hostToken={hostToken} state={state} />;
}

function GodView({
  code,
  hostToken,
  state,
}: {
  code: string;
  hostToken: string;
  state: NonNullable<ReturnType<typeof useGameState>["state"]>;
}) {
  const [showHistory, setShowHistory] = useState(false);
  const alive = state.players.filter((p) => p.alive);
  const mafiaAlive = alive.filter((p) => p.role === "mafia").length;
  const townAlive = alive.length - mafiaAlive;

  async function toggle(playerId: string, currentlyAlive: boolean) {
    if (currentlyAlive) {
      await apiPost(`/api/game/${code}/eliminate`, { playerId, source: "manual" }, hostToken).catch(() => {});
    } else {
      await apiPost(`/api/game/${code}/eliminate`, { playerId, revive: true }, hostToken).catch(() => {});
    }
  }

  async function openVote() {
    await apiPost(`/api/game/${code}/vote/open`, {}, hostToken).catch(() => {});
  }

  async function closeVote() {
    await apiPost(`/api/game/${code}/vote/close`, {}, hostToken).catch(() => {});
  }

  async function confirmElimination(playerId: string | null) {
    await apiPost(`/api/game/${code}/eliminate`, { playerId, source: "vote" }, hostToken).catch(() => {});
  }

  async function revote() {
    await apiPost(`/api/game/${code}/vote/revote`, {}, hostToken).catch(() => {});
  }

  async function resetGame() {
    if (!confirm("Deal fresh roles to the same room?")) return;
    await apiPost(`/api/game/${code}/reset`, {}, hostToken).catch(() => {});
  }

  async function endGame() {
    if (!confirm("End the game for everyone?")) return;
    await apiPost(`/api/game/${code}/end`, {}, hostToken).catch(() => {});
  }

  const nameOf = (id: string | null) => state.players.find((p) => p.id === id)?.name ?? "—";

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-6 px-4 pb-32 pt-8">
      <div className="glass rounded-card p-4 text-sm text-ink">
        Alive {alive.length} · Mafia {mafiaAlive} · Town {townAlive} · Round {state.round}
      </div>

      <EvidenceBoard players={state.players} onToggle={toggle} />

      {state.status === "voting" && state.vote && (
        <div className="glass rounded-card p-4">
          <h3 className="mb-2 font-display text-lg text-ink">Live votes</h3>
          <p className="mb-2 text-xs text-muted">
            {state.vote.castCount}/{state.vote.aliveCount} have voted
          </p>
          <ul className="flex flex-col gap-1 text-sm">
            {state.vote.votes &&
              Object.entries(state.vote.votes).map(([voterId, targetId]) => (
                <li key={voterId} className="text-ink">
                  {nameOf(voterId)} → <span className="text-accent">{nameOf(targetId)}</span>
                </li>
              ))}
          </ul>
        </div>
      )}

      {state.status === "tally" && state.tally && (
        <div className="glass rounded-card p-4">
          <h3 className="mb-3 font-display text-lg text-ink">Tally</h3>
          <TallyBars players={state.players} counts={state.tally.counts} suggestedId={state.tally.suggested} />
        </div>
      )}

      <div>
        <button onClick={() => setShowHistory((s) => !s)} className="text-xs text-muted underline underline-offset-4">
          {showHistory ? "Hide" : "Show"} vote history
        </button>
        {showHistory && (
          <ul className="mt-2 flex flex-col gap-2 text-xs text-muted">
            {state.voteHistory.length === 0 && <li>No rounds yet.</li>}
            {state.voteHistory.map((h, i) => (
              <li key={i} className="glass rounded-card p-2">
                Round {h.round}
                {h.revote ? " (tie → revote)" : h.eliminated ? ` — ${nameOf(h.eliminated)} eliminated` : " — no elimination"}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="glass rounded-card border-accent/30 p-4">
        <p className="mb-3 text-xs uppercase tracking-wide text-muted">Danger zone</p>
        <div className="flex gap-3">
          <button onClick={resetGame} className="flex-1 rounded-card border border-border px-4 py-2 text-sm text-ink">
            Reset game
          </button>
          <button onClick={endGame} className="flex-1 rounded-card border border-accent/50 px-4 py-2 text-sm text-accent">
            End game
          </button>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-bg/90 p-4 backdrop-blur">
        <div className="mx-auto flex max-w-md gap-3">
          {state.status === "playing" && (
            <button onClick={openVote} className="w-full rounded-card bg-accent px-6 py-3 font-display text-white">
              Open Vote
            </button>
          )}
          {state.status === "voting" && (
            <button onClick={closeVote} className="w-full rounded-card bg-accent px-6 py-3 font-display text-white">
              Close Vote
            </button>
          )}
          {state.status === "tally" && state.tally && (
            <div className="flex w-full flex-col gap-2">
              <button
                onClick={() => confirmElimination(state.tally!.suggested)}
                disabled={!state.tally.suggested}
                className="w-full rounded-card bg-accent px-6 py-3 font-display text-white disabled:opacity-40"
              >
                Confirm Elimination{state.tally.suggested ? `: ${nameOf(state.tally.suggested)}` : ""}
              </button>
              <div className="flex gap-2">
                {state.tally.tied && (
                  <button onClick={revote} className="flex-1 rounded-card border border-border px-4 py-2 text-sm text-ink">
                    Revote (tied)
                  </button>
                )}
                <button
                  onClick={() => confirmElimination(null)}
                  className="flex-1 rounded-card border border-border px-4 py-2 text-sm text-ink"
                >
                  No Elimination
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
