"use client";

import { formatEther } from "viem";
import type { GamePhase, GameData } from "@/lib/types";
import { MULTIPLIER_TABLE } from "@/lib/types";
import { t } from "@/lib/i18n";

interface GameStatusProps {
  phase: GamePhase;
  game: GameData | null;
}

export function GameStatus({ phase, game }: GameStatusProps) {
  if ((phase === "idle" && !game) || !game) {
    return null;
  }

  const multiplierDisplay = (game.multiplier / 100).toFixed(2);
  const betDisplay = formatEther(game.betAmount);
  const potentialPayout = formatEther(
    (game.betAmount * BigInt(game.multiplier)) / 100n,
  );

  const isBoom =
    phase === "ended" &&
    !game.active &&
    game.bombBitmap > 0 &&
    game.multiplier === 100;

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Multiplier display */}
      <div className="text-center">
        <p className="text-[9px] text-muted-foreground font-pixel mb-1">
          {t.status.multiplier}
        </p>
        <p
          className={`text-4xl font-pixel ${
            isBoom
              ? "text-bomb-red text-glow-red"
              : "text-gold text-glow-gold"
          }`}
        >
          {multiplierDisplay}x
        </p>
      </div>

      {/* Bet & Payout */}
      <div className="flex gap-6 text-center">
        <div>
          <p className="text-[8px] text-muted-foreground font-pixel">
            {t.status.bet}
          </p>
          <p className="text-xs text-foreground font-body tabular-nums">
            {betDisplay} ETH
          </p>
        </div>
        <div>
          <p className="text-[8px] text-muted-foreground font-pixel">
            {t.status.payout}
          </p>
          <p className="text-xs text-neon text-glow-neon font-body tabular-nums">
            {potentialPayout} ETH
          </p>
        </div>
      </div>

      {/* Multiplier progression */}
      <div className="flex gap-1">
        {MULTIPLIER_TABLE.map((mult, i) => (
          <div
            key={i}
            className={`px-2 py-1 text-[7px] font-pixel pixel-border ${
              i < game.picksMade
                ? "bg-neon/20 text-neon"
                : i === game.picksMade && game.active
                  ? "text-gold animate-pulse pixel-border-gold"
                  : "text-muted-foreground"
            }`}
          >
            {(mult / 100).toFixed(1)}x
          </div>
        ))}
      </div>

      {/* Game result */}
      {phase === "ended" && (
        <div className="text-center">
          {isBoom ? (
            <p className="text-lg text-bomb-red text-glow-red font-pixel">
              {t.status.boom}
            </p>
          ) : (
            <p className="text-lg text-neon text-glow-neon font-pixel">
              {t.status.won} {potentialPayout} ETH
            </p>
          )}
        </div>
      )}
    </div>
  );
}
