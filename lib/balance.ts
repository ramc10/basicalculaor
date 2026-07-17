import type { GameConfig } from "./types";

export function recommendedMafia(playerCount: number): number {
  return Math.max(1, Math.round(playerCount / 4));
}

export function villagerCount(playerCount: number, config: GameConfig): number {
  return Math.max(0, playerCount - config.mafia - config.doctor - config.police);
}

export function mafiaRatioLabel(
  playerCount: number,
  mafia: number
): { ratio: number; label: "town-favored" | "balanced" | "mafia-favored" } {
  const ratio = playerCount > 0 ? mafia / playerCount : 0;
  if (ratio <= 0.22) return { ratio, label: "town-favored" };
  if (ratio <= 0.3) return { ratio, label: "balanced" };
  return { ratio, label: "mafia-favored" };
}
