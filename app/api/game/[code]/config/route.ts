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
    if (game.status !== "lobby") throw new ApiError(409, "ALREADY_ASSIGNED", "Roles already dealt.");

    const body = await req.json().catch(() => ({}));
    const clamp = (n: unknown, fallback: number) =>
      Number.isFinite(n) ? Math.max(0, Math.floor(Number(n))) : fallback;

    game.config = {
      mafia: clamp(body?.mafia, game.config.mafia),
      doctor: clamp(body?.doctor, game.config.doctor),
      police: clamp(body?.police, game.config.police),
    };

    await saveGame(game);
    return NextResponse.json({ ok: true, config: game.config }, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
