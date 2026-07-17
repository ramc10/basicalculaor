"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Role } from "@/lib/types";

const ROLE_INFO: Record<string, { label: string; color: string; power: string }> = {
  mafia: { label: "Mafia", color: "#E11D48", power: "Kill one player each night. Trust your family." },
  doctor: { label: "Doctor", color: "#10B981", power: "Save one player each night." },
  police: { label: "Police", color: "#3B82F6", power: "Check one player each night." },
  villager: { label: "Villager", color: "#F59E0B", power: "No powers. Deduce, discuss, vote." },
};

export function RoleCard({
  role,
  mafiaTeammates,
}: {
  role: Role;
  mafiaTeammates: { id: string; name: string }[] | null;
}) {
  const [scanning, setScanning] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (!role) {
    return (
      <div className="glass flex h-80 w-60 items-center justify-center rounded-card">
        <p className="text-sm text-muted">Waiting for the God to deal…</p>
      </div>
    );
  }

  const info = ROLE_INFO[role];

  function beginHold() {
    setScanning(true);
    timeoutRef.current = setTimeout(() => {
      setRevealed(true);
      setScanning(false);
      if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(30);
    }, 600);
  }

  function cancelHold() {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setScanning(false);
    setRevealed(false);
  }

  return (
    <div
      className="relative h-80 w-60 touch-none select-none"
      onPointerDown={beginHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
    >
      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div
            key="mask"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            className="glass relative flex h-full w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-card"
          >
            <div className="text-5xl opacity-70">🎭</div>
            <p className="font-display text-lg text-ink">Hold to unmask</p>
            {scanning && (
              <motion.div
                initial={{ y: "-100%" }}
                animate={{ y: "300%" }}
                transition={{ duration: 0.6, ease: "linear" }}
                className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-transparent via-accent/60 to-transparent"
              />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="face"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="glass flex h-full w-full flex-col items-center justify-center gap-3 rounded-card border p-6 text-center"
            style={{ borderColor: info.color, boxShadow: `0 0 40px ${info.color}33` }}
          >
            <p className="font-display text-3xl" style={{ color: info.color }}>
              {info.label}
            </p>
            <p className="text-sm text-muted">{info.power}</p>
            {role === "mafia" && mafiaTeammates && mafiaTeammates.length > 0 && (
              <div className="mt-3 border-t border-border pt-3">
                <p className="text-xs text-muted">Your family:</p>
                <p className="text-sm text-ink">{mafiaTeammates.map((m) => m.name).join(" · ")}</p>
                <p className="mt-1 text-[10px] text-muted">
                  They know you too. Never say these names out loud.
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
