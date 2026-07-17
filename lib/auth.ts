import type { Game, Player } from "./types";

export type Caller =
  | { type: "host" }
  | { type: "player"; player: Player }
  | { type: "public" };

export function getToken(req: Request): string | null {
  const header = req.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    return header.slice("Bearer ".length).trim() || null;
  }
  return null;
}

export function resolveCaller(game: Game, token: string | null): Caller {
  if (!token) return { type: "public" };
  if (token === game.hostToken) return { type: "host" };
  const player = game.players.find((p) => p.id === token);
  if (player) return { type: "player", player };
  return { type: "public" };
}
