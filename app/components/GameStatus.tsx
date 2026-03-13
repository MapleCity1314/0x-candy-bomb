"use client";

import { Badge } from "@/components/ui/badge";
import { formatEther } from "viem";
import type { GamePhase, GameData } from "@/lib/types";
import { MULTIPLIER_TABLE } from "@/lib/types";

interface GameStatusProps {
  phase: GamePhase;
  game: GameData | null;
}

export function GameStatus({ phase, game }: GameStatusProps) {
  if (phase === "idle" || !game) {
    return (
      <div className="flex flex-col items-center gap-2">
        <p className="text-[10px] text-muted-foreground">
          PICK CANDIES, DODGE BOMBS
        </p>
        <p className="text-[8px] text-muted-foreground">
          3 BOMBS HIDDEN IN 9 CANDIES
        </p>
      </div>
    );
  }

  const multiplierDisplay = (game.multiplier / 100).toFixed(2);
  const betDisplay = formatEther(game.betAmount);
  const potentialPayout = formatEther(
    (game.betAmount * BigInt(game.multiplier)) / 100n,
  );

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Multiplier display */}
      <div className="text-center">
        <p className="text-[8px] text-muted-foreground mb-1">MULTIPLIER</p>
        <p
          className={`text-2xl ${
            phase === "ended" && !game.active && game.bombBitmap > 0 && game.multiplier === 100
              ? "text-bomb-red text-glow-red"
              : "text-gold text-glow-gold"
          }`}
        >
          {multiplierDisplay}x
        </p>
      </div>

      {/* Bet & Payout */}
      <div className="flex gap-4 text-[8px]">
        <div className="text-center">
          <p className="text-muted-foreground">BET</p>
          <p className="text-foreground">{betDisplay} ETH</p>
        </div>
        <div className="text-center">
          <p className="text-muted-foreground">PAYOUT</p>
          <p className="text-neon text-glow-neon">{potentialPayout} ETH</p>
        </div>
      </div>

      {/* Multiplier progression */}
      <div className="flex gap-1">
        {MULTIPLIER_TABLE.map((mult, i) => (
          <Badge
            key={i}
            variant={i < game.picksMade ? "default" : "outline"}
            className={`text-[7px] px-1.5 py-0.5 ${
              i < game.picksMade
                ? "bg-neon/20 text-neon border-neon"
                : i === game.picksMade && game.active
                  ? "border-gold text-gold animate-pulse"
                  : "border-border text-muted-foreground"
            }`}
          >
            {(mult / 100).toFixed(1)}x
          </Badge>
        ))}
      </div>

      {/* Game result */}
      {phase === "ended" && (
        <div className="text-center">
          {game.bombBitmap > 0 && game.multiplier <= 100 ? (
            <p className="text-sm text-bomb-red text-glow-red">BOOM!</p>
          ) : (
            <p className="text-sm text-neon text-glow-neon">
              WON {potentialPayout} ETH
            </p>
          )}
        </div>
      )}
    </div>
  );
}
