import { ApiError } from "./errors";
import type { Game, GameConfig } from "./types";

const NAME_MAX_LEN = 14;
const MAX_PLAYERS = 30;

// Strips emoji / non basic-multilingual-plane symbols, trims whitespace.
export function sanitizeName(raw: string): string {
  const stripped = raw.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, "");
  return stripped.trim().slice(0, NAME_MAX_LEN);
}

export function validateJoin(game: Game, rawName: string): string {
  if (game.status !== "lobby") {
    throw new ApiError(409, "GAME_IN_PROGRESS", "Game's already running.");
  }
  const name = sanitizeName(rawName);
  if (!name) {
    throw new ApiError(422, "INVALID_NAME", "Enter a name.");
  }
  if (game.players.length >= MAX_PLAYERS) {
    throw new ApiError(409, "ROOM_FULL", "This room is full.");
  }
  const taken = game.players.some((p) => p.name.toLowerCase() === name.toLowerCase());
  if (taken) {
    throw new ApiError(409, "NAME_TAKEN", "That identity is taken.");
  }
  return name;
}

export function validateConfig(playerCount: number, config: GameConfig): void {
  if (config.mafia < 1) {
    throw new ApiError(422, "INVALID_CONFIG", "Need at least 1 mafia.");
  }
  if (config.mafia < 0 || config.doctor < 0 || config.police < 0) {
    throw new ApiError(422, "INVALID_CONFIG", "Role counts can't be negative.");
  }
  if (config.mafia + config.doctor + config.police > playerCount) {
    throw new ApiError(422, "INVALID_CONFIG", "Too many special roles for this many players.");
  }
}

export function validateAssign(game: Game): void {
  if (game.status !== "lobby") {
    throw new ApiError(409, "ALREADY_ASSIGNED", "Roles have already been dealt.");
  }
  if (game.players.length < 4) {
    throw new ApiError(422, "NOT_ENOUGH_PLAYERS", "Need at least 4 players.");
  }
  validateConfig(game.players.length, game.config);
}
