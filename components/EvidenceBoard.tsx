"use client";

import { Silhouette } from "./Silhouette";

const ROLE_COLORS: Record<string, string> = {
  mafia: "#E11D48",
  doctor: "#10B981",
  police: "#3B82F6",
  villager: "#F59E0B",
};

export function EvidenceBoard({
  players,
  onToggle,
}: {
  players: { id: string; name: string; role: string | null | undefined; alive: boolean }[];
  onToggle: (id: string, currentlyAlive: boolean) => void;
}) {
  const living = players.filter((p) => p.alive);
  const dead = players.filter((p) => !p.alive);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {living.map((p) => (
          <button
            key={p.id}
            onClick={() => onToggle(p.id, true)}
            className="glass flex items-center gap-2 rounded-card p-2 text-left transition-colors hover:bg-white/5"
          >
            <Silhouette id={p.id} size={32} />
            <div className="min-w-0">
              <p className="truncate text-sm text-ink">{p.name}</p>
              {p.role && (
                <p
                  className="text-[10px] uppercase tracking-wide"
                  style={{ color: ROLE_COLORS[p.role] }}
                >
                  {p.role}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {dead.length > 0 && (
        <div>
          <p className="mb-2 text-xs uppercase tracking-wide text-muted">Graveyard</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {dead.map((p) => (
              <button
                key={p.id}
                onClick={() => onToggle(p.id, false)}
                className="glass flex items-center gap-2 rounded-card p-2 text-left opacity-50 transition-opacity hover:opacity-80"
              >
                <Silhouette id={p.id} size={32} />
                <div className="min-w-0">
                  <p className="truncate text-sm text-ink line-through">{p.name}</p>
                  {p.role && (
                    <p
                      className="text-[10px] uppercase tracking-wide"
                      style={{ color: ROLE_COLORS[p.role] }}
                    >
                      {p.role}
                    </p>
                  )}
                </div>
                <span className="ml-auto text-accent">✕</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
