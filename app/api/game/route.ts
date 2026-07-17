import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { generateUniqueCode, saveGame } from "@/lib/game";
import { errorResponse } from "@/lib/errors";
import type { Game } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const code = await generateUniqueCode();
    const hostToken = randomUUID();

    const game: Game = {
      code,
      hostToken,
      status: "lobby",
      round: 1,
      config: {
        mafia: body?.config?.mafia ?? 1,
        doctor: body?.config?.doctor ?? 1,
        police: body?.config?.police ?? 1,
      },
      players: [],
      currentVote: null,
      voteHistory: [],
      createdAt: Date.now(),
    };

    await saveGame(game);

    return NextResponse.json({ code, hostToken }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
