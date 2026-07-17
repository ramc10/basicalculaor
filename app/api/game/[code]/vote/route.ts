import { NextResponse } from "next/server";
import { loadGame, saveGame } from "@/lib/game";
import { getToken, resolveCaller } from "@/lib/auth";
import { ApiError, errorResponse } from "@/lib/errors";

export async function POST(req: Request, { params }: { params: { code: string } }) {
  try {
    const game = await loadGame(params.code);
    if (!game) throw new ApiError(404, "ROOM_NOT_FOUND", "No such room.");

    if (game.status !== "voting" || !game.currentVote?.open) {
      throw new ApiError(409, "VOTE_NOT_OPEN", "Voting isn't open right now.");
    }

    const token = getToken(req);
    const caller = resolveCaller(game, token);
    if (caller.type !== "player") throw new ApiError(401, "UNKNOWN_PLAYER", "Unknown player.");
    if (!caller.player.alive) throw new ApiError(403, "DEAD_CANNOT_VOTE", "The dead don't vote.");

    const body = await req.json().catch(() => ({}));
    const targetId = String(body?.targetId ?? "");

    if (targetId === caller.player.id) {
      throw new ApiError(400, "NO_SELF_VOTE", "You can't vote for yourself.");
    }

    const target = game.players.find((p) => p.id === targetId);
    if (!target || !target.alive) {
      throw new ApiError(400, "INVALID_TARGET", "That player can't be voted for.");
    }

    const eligible = game.currentVote.eligibleTargets;
    if (eligible && !eligible.includes(targetId)) {
      throw new ApiError(400, "NOT_IN_REVOTE", "That player isn't in this revote.");
    }

    game.currentVote.votes[caller.player.id] = targetId;
    await saveGame(game);

    const aliveCount = game.players.filter((p) => p.alive).length;
    const castCount = Object.keys(game.currentVote.votes).length;

    return NextResponse.json({ ok: true, castCount, aliveCount }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
