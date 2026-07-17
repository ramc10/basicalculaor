import { customAlphabet } from "nanoid";
import { getKV } from "./kv";
import type { Game } from "./types";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const genCode = customAlphabet(ALPHABET, 4);

export const TTL_SECONDS = 24 * 60 * 60;

function key(code: string): string {
  return `game:${code.toUpperCase()}`;
}

export async function generateUniqueCode(): Promise<string> {
  const kv = getKV();
  for (let i = 0; i < 20; i++) {
    const code = genCode();
    const existing = await kv.get(key(code));
    if (!existing) return code;
  }
  throw new Error("Could not generate a unique room code");
}

export async function loadGame(code: string): Promise<Game | null> {
  const kv = getKV();
  return kv.get<Game>(key(code));
}

export async function saveGame(game: Game): Promise<void> {
  const kv = getKV();
  await kv.set(key(game.code), game, TTL_SECONDS);
}

export async function deleteGame(code: string): Promise<void> {
  const kv = getKV();
  await kv.del(key(code));
}

export { recommendedMafia, villagerCount, mafiaRatioLabel } from "./balance";
