import { NextResponse } from "next/server";
import { loadGame, saveGame } from "@/lib/game";
import { getToken, resolveCaller } from "@/lib/auth";
import { ApiError, errorResponse } from "@/lib/errors";

export async function POST(req: Request, { params }: { params: { code: string } }) {
  try {
    const game = await loadGame(params.code);
    if (!game) throw new ApiError(404, "ROOM_NOT_FOUND", "No such room.");

    const token = getToken(req);
    const caller = resolveCaller(game, token);
    if (caller.type !== "host") throw new ApiError(401, "NOT_HOST", "Only the God can do that.");
    if (game.status !== "playing") throw new ApiError(409, "WRONG_STATUS", "Can't open a vote right now.");

    const aliveCount = game.players.filter((p) => p.alive).length;
    if (aliveCount === 0) throw new ApiError(422, "NO_ALIVE_PLAYERS", "No one left alive to vote.");

    const body = await req.json().catch(() => ({}));
    const eligibleTargets: string[] | null = Array.isArray(body?.eligibleTargets)
      ? body.eligibleTargets
      : null;

    game.currentVote = { open: true, votes: {}, eligibleTargets };
    game.status = "voting";

    await saveGame(game);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
