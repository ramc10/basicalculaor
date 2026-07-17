"use client";

import { motion } from "framer-motion";

export function TallyBars({
  players,
  counts,
  suggestedId,
}: {
  players: { id: string; name: string }[];
  counts: Record<string, number>;
  suggestedId: string | null;
}) {
  const values = Object.values(counts);
  const max = values.length > 0 ? Math.max(...values) : 1;
  const entries = players
    .filter((p) => (counts[p.id] ?? 0) > 0)
    .sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0));

  if (entries.length === 0) {
    return <p className="text-sm text-muted">No votes cast.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {entries.map((p, i) => {
        const count = counts[p.id] ?? 0;
        const pct = (count / max) * 100;
        const isLeader = p.id === suggestedId;
        return (
          <div key={p.id}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className={isLeader ? "text-accent" : "text-ink"}>{p.name}</span>
              <span className="tabular-nums text-muted">{count}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
                className={`h-full rounded-full ${isLeader ? "animate-pulse bg-accent" : "bg-white/40"}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
