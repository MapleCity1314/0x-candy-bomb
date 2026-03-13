export type CandyState = "hidden" | "safe" | "bomb";

export type GamePhase = "idle" | "betting" | "picking" | "ended";

export interface GameData {
  betAmount: bigint;
  multiplier: number;
  picksMade: number;
  bombBitmap: number;
  pickBitmap: number;
  active: boolean;
}

export type GameEvent =
  | { type: "start"; betAmount: string }
  | { type: "pick"; index: number; picksMade: number; multiplier: number }
  | { type: "bomb"; index: number }
  | { type: "cashout"; payout: string; multiplier: number };

export const GRID_SIZE = 9;
export const BOMB_COUNT = 3;
export const MAX_PICKS = GRID_SIZE - BOMB_COUNT;

export const MULTIPLIER_TABLE = [100, 125, 160, 210, 300, 500, 900] as const;

export type Toast = {
  id: string;
  message: string;
  type: "success" | "error" | "info";
  duration?: number;
};

export type GameRecord = {
  timestamp: number;
  bet: string;
  payout: string;
  multiplier: number;
  won: boolean;
};
