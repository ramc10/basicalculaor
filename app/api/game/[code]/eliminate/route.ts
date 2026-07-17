import { NextResponse } from "next/server";
import { loadGame, saveGame } from "@/lib/game";
import { getToken, resolveCaller } from "@/lib/auth";
import { computeTally } from "@/lib/tally";
import { ApiError, errorResponse } from "@/lib/errors";

type Source = "vote" | "night" | "manual";

export async function POST(req: Request, { params }: { params: { code: string } }) {
  try {
    const game = await loadGame(params.code);
    if (!game) throw new ApiError(404, "ROOM_NOT_FOUND", "No such room.");

    const token = getToken(req);
    const caller = resolveCaller(game, token);
    if (caller.type !== "host") throw new ApiError(401, "NOT_HOST", "Only the God can do that.");

    const body = await req.json().catch(() => ({}));
    const playerId: string | null = body?.playerId ?? null;
    const source: Source = body?.source ?? "manual";
    const revive: boolean = Boolean(body?.revive);

    if (revive) {
      if (!playerId) throw new ApiError(422, "MISSING_PLAYER", "playerId required.");
      const player = game.players.find((p) => p.id === playerId);
      if (!player) throw new ApiError(404, "PLAYER_NOT_FOUND", "No such player.");
      player.alive = true;
      await saveGame(game);
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    if (source === "vote") {
      if (game.status !== "tally" || !game.currentVote) {
        throw new ApiError(409, "WRONG_STATUS", "No tally to confirm.");
      }
      const tally = computeTally(game.currentVote.votes);

      if (playerId) {
        const player = game.players.find((p) => p.id === playerId);
        if (!player) throw new ApiError(404, "PLAYER_NOT_FOUND", "No such player.");
        player.alive = false;
      }

      game.voteHistory.push({
        round: game.round,
        tally: tally.counts,
        eliminated: playerId,
        revote: false,
      });

      game.currentVote = null;
      game.round += 1;
      game.status = "playing";
      await saveGame(game);
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    // night / manual elimination — doesn't touch vote state
    if (!playerId) throw new ApiError(422, "MISSING_PLAYER", "playerId required.");
    const player = game.players.find((p) => p.id === playerId);
    if (!player) throw new ApiError(404, "PLAYER_NOT_FOUND", "No such player.");
    player.alive = false;

    await saveGame(game);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
