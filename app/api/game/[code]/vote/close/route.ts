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
    if (game.status !== "voting" || !game.currentVote) {
      throw new ApiError(409, "VOTE_NOT_OPEN", "No vote is open.");
    }

    game.currentVote.open = false;
    game.status = "tally";
    await saveGame(game);

    const tally = computeTally(game.currentVote.votes);
    return NextResponse.json(
      { tally: tally.counts, tied: tally.tied, suggested: tally.suggested, tiedIds: tally.tiedIds },
      { status: 200 }
    );
  } catch (err) {
    return errorResponse(err);
  }
}
