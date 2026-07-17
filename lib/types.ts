export type Role = "mafia" | "doctor" | "police" | "villager" | null;

export type GameStatus = "lobby" | "playing" | "voting" | "tally" | "ended";

export interface Player {
  id: string;
  name: string;
  role: Role;
  alive: boolean;
  joinedAt: number;
}

export interface GameConfig {
  mafia: number;
  doctor: number;
  police: number;
}

export interface CurrentVote {
  open: boolean;
  eligibleTargets: string[] | null;
  votes: Record<string, string>;
}

export interface VoteHistoryEntry {
  round: number;
  tally: Record<string, number>;
  eliminated: string | null;
  revote: boolean;
}

export interface Game {
  code: string;
  hostToken: string;
  status: GameStatus;
  round: number;
  config: GameConfig;
  players: Player[];
  currentVote: CurrentVote | null;
  voteHistory: VoteHistoryEntry[];
  createdAt: number;
}
