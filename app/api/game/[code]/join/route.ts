import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { loadGame, saveGame } from "@/lib/game";
import { validateJoin } from "@/lib/validate";
import { ApiError, errorResponse } from "@/lib/errors";
import type { Player } from "@/lib/types";

export async function POST(req: Request, { params }: { params: { code: string } }) {
  try {
    const game = await loadGame(params.code);
    if (!game) throw new ApiError(404, "ROOM_NOT_FOUND", "No such room.");

    const body = await req.json().catch(() => ({}));
    const name = validateJoin(game, String(body?.name ?? ""));

    const player: Player = {
      id: randomUUID(),
      name,
      role: null,
      alive: true,
      joinedAt: Date.now(),
    };

    game.players.push(player);
    await saveGame(game);

    return NextResponse.json({ playerId: player.id }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
