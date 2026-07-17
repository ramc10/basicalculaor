import { NextResponse } from "next/server";
import { loadGame, saveGame } from "@/lib/game";
import { getToken, resolveCaller } from "@/lib/auth";
import { computeTally } from "@/lib/tally";
import { ApiError, errorResponse } from "@/lib/errors";

export async function POST(req: Request, { params }: { params: { code: string } }) {
  try {
    const game = await loadGame(params.code);
    if (!game) throw new ApiError(404, "ROOM_NOT_FOUND", "No such room.");

    const token = getToken(req);
    const caller = resolveCaller(game, token);
    if (caller.type !== "host") throw new ApiError(401, "NOT_HOST", "Only the God can do that.");
    if (game.status !== "tally" || !game.currentVote) {
      throw new ApiError(409, "WRONG_STATUS", "No tally to revote from.");
    }

    const tally = computeTally(game.currentVote.votes);
    if (tally.tiedIds.length < 2) {
      throw new ApiError(422, "NOT_TIED", "There's no tie to revote.");
    }

    game.voteHistory.push({
      round: game.round,
      tally: tally.counts,
      eliminated: null,
      revote: true,
    });

    game.currentVote = { open: true, votes: {}, eligibleTargets: tally.tiedIds };
    game.status = "voting";

    await saveGame(game);
    return NextResponse.json({ ok: true, eligibleTargets: tally.tiedIds }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
