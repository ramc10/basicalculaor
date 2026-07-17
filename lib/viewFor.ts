import type { Caller } from "./auth";
import type { Game, GameConfig, Role, VoteHistoryEntry } from "./types";
import { computeTally } from "./tally";
import { villagerCount } from "./game";

export interface PublicPlayer {
  id: string;
  name: string;
  alive: boolean;
  role: Role | undefined;
}

export interface StateView {
  code: string;
  status: Game["status"];
  round: number;
  isHost: boolean;
  you: { id: string; name: string; role: Role; alive: boolean } | null;
  players: PublicPlayer[];
  playerCount: number;
  config: GameConfig | null;
  villagers: number | null;
  mafiaTeammates: { id: string; name: string }[] | null;
  vote: {
    open: boolean;
    castCount: number;
    aliveCount: number;
    eligibleTargets: string[] | null;
    yourVote: string | null;
    votes: Record<string, string> | null;
  } | null;
  tally: {
    counts: Record<string, number>;
    tied: boolean;
    suggested: string | null;
    tiedIds: string[];
  } | null;
  voteHistory: VoteHistoryEntry[];
}

export function buildStateView(game: Game, caller: Caller): StateView {
  const isHost = caller.type === "host";
  const selfPlayer = caller.type === "player" ? caller.player : null;

  const players: PublicPlayer[] = game.players.map((p) => {
    let role: Role | undefined = undefined;
    if (isHost) role = p.role;
    else if (selfPlayer && selfPlayer.id === p.id) role = p.role;
    return { id: p.id, name: p.name, alive: p.alive, role };
  });

  const you = selfPlayer
    ? {
        id: selfPlayer.id,
        name: selfPlayer.name,
        role: selfPlayer.role,
        alive: selfPlayer.alive,
      }
    : null;

  let mafiaTeammates: { id: string; name: string }[] | null = null;
  if (isHost) {
    mafiaTeammates = game.players
      .filter((p) => p.role === "mafia")
      .map((p) => ({ id: p.id, name: p.name }));
  } else if (selfPlayer && selfPlayer.role === "mafia") {
    mafiaTeammates = game.players
      .filter((p) => p.role === "mafia" && p.id !== selfPlayer.id)
      .map((p) => ({ id: p.id, name: p.name }));
  }

  const aliveCount = game.players.filter((p) => p.alive).length;

  let vote: StateView["vote"] = null;
  if (game.currentVote) {
    const cv = game.currentVote;
    vote = {
      open: cv.open,
      castCount: Object.keys(cv.votes).length,
      aliveCount,
      eligibleTargets: cv.eligibleTargets,
      yourVote: selfPlayer ? cv.votes[selfPlayer.id] ?? null : null,
      votes: isHost ? cv.votes : null,
    };
  }

  let tally: StateView["tally"] = null;
  if (game.status === "tally" && game.currentVote) {
    tally = computeTally(game.currentVote.votes);
  }

  const config = isHost ? game.config : null;
  const villagers = isHost ? villagerCount(game.players.length, game.config) : null;

  return {
    code: game.code,
    status: game.status,
    round: game.round,
    isHost,
    you,
    players,
    playerCount: game.players.length,
    config,
    villagers,
    mafiaTeammates,
    vote,
    tally,
    voteHistory: game.voteHistory,
  };
}
