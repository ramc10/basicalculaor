"use client";

import { motion } from "framer-motion";
import { Silhouette } from "./Silhouette";

export function VoteGrid({
  players,
  selfId,
  selectedId,
  onSelect,
  disabled,
}: {
  players: { id: string; name: string; alive: boolean }[];
  selfId: string | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
      {players
        .filter((p) => p.alive)
        .map((p) => {
          const isSelf = p.id === selfId;
          const isSelected = p.id === selectedId;
          return (
            <button
              key={p.id}
              type="button"
              disabled={isSelf || disabled}
              onClick={() => onSelect(p.id)}
              className={`glass relative flex flex-col items-center gap-2 rounded-card p-3 transition-opacity ${
                isSelf || disabled ? "opacity-40" : "hover:bg-white/5"
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="vote-ring"
                  className="pointer-events-none absolute inset-0 rounded-card border-2 border-accent"
                  transition={{ duration: 0.15 }}
                />
              )}
              <Silhouette id={p.id} size={44} />
              <span className="max-w-[4rem] truncate text-xs text-ink">{p.name}</span>
              {isSelf && <span className="text-[10px] text-muted">you</span>}
            </button>
          );
        })}
    </div>
  );
}
