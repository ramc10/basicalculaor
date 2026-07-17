import { NextResponse } from "next/server";
import { loadGame, saveGame } from "@/lib/game";
import { getToken, resolveCaller } from "@/lib/auth";
import { validateAssign } from "@/lib/validate";
import { shuffle } from "@/lib/shuffle";
import { ApiError, errorResponse } from "@/lib/errors";
import type { Role } from "@/lib/types";

export async function POST(req: Request, { params }: { params: { code: string } }) {
  try {
    const game = await loadGame(params.code);
    if (!game) throw new ApiError(404, "ROOM_NOT_FOUND", "No such room.");

    const token = getToken(req);
    const caller = resolveCaller(game, token);
    if (caller.type !== "host") throw new ApiError(401, "NOT_HOST", "Only the God can do that.");

    validateAssign(game);

    const deck: Role[] = [
      ...Array(game.config.mafia).fill("mafia"),
      ...Array(game.config.doctor).fill("doctor"),
      ...Array(game.config.police).fill("police"),
    ];
    while (deck.length < game.players.length) deck.push("villager");

    const shuffledOrder = shuffle(game.players.map((p) => p.id));
    const roleByPlayer = new Map<string, Role>();
    shuffledOrder.forEach((id, i) => roleByPlayer.set(id, deck[i]));

    game.players = game.players.map((p) => ({ ...p, role: roleByPlayer.get(p.id) ?? "villager" }));
    game.status = "playing";
    game.round = 1;

    await saveGame(game);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
