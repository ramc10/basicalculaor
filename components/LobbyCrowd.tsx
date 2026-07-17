"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Silhouette } from "./Silhouette";

export function LobbyCrowd({ players }: { players: { id: string; name: string }[] }) {
  return (
    <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
      <AnimatePresence>
        {players.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 12, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex flex-col items-center gap-2"
          >
            <Silhouette id={p.id} size={56} />
            <span className="max-w-[4.5rem] truncate text-xs text-muted">{p.name}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
