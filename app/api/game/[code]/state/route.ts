import { NextResponse } from "next/server";
import { loadGame } from "@/lib/game";
import { getToken, resolveCaller } from "@/lib/auth";
import { buildStateView } from "@/lib/viewFor";
import { ApiError, errorResponse } from "@/lib/errors";

export async function GET(req: Request, { params }: { params: { code: string } }) {
  try {
    const game = await loadGame(params.code);
    if (!game) throw new ApiError(404, "ROOM_NOT_FOUND", "This room has dissolved into the night.");

    const token = getToken(req);
    const caller = resolveCaller(game, token);
    const view = buildStateView(game, caller);

    return NextResponse.json(view, { status: 200 });
  } catch (err) {
    return errorResponse(err);
  }
}
