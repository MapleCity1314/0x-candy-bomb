"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import type { GamePhase } from "@/lib/types";

interface GameControlsProps {
  phase: GamePhase;
  isPending: boolean;
  isConnected: boolean;
  multiplier: number;
  picksMade: number;
  onStartGame: (betEth: string) => void;
  onCashOut: () => void;
  onReset: () => void;
}

const BET_PRESETS = ["0.001", "0.005", "0.01", "0.05"];

export function GameControls({
  phase,
  isPending,
  isConnected,
  multiplier,
  picksMade,
  onStartGame,
  onCashOut,
  onReset,
}: GameControlsProps) {
  const [betAmount, setBetAmount] = useState("0.01");

  if (!isConnected) return null;

  if (phase === "idle" || phase === "ended") {
    return (
      <div className="flex flex-col gap-4">
        {phase === "ended" && (
          <button
            onClick={onReset}
            className="pixel-border pixel-btn bg-secondary px-4 py-2 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
          >
            NEW GAME
          </button>
        )}
        {phase === "idle" && (
          <>
            <div className="flex flex-col gap-2">
              <label className="text-[8px] text-muted-foreground">
                BET AMOUNT (ETH)
              </label>
              <Input
                type="number"
                step="0.001"
                min="0.001"
                value={betAmount}
                onChange={(e) => setBetAmount(e.target.value)}
                className="pixel-border bg-secondary text-center text-xs font-pixel h-10"
              />
              <div className="flex gap-2">
                {BET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setBetAmount(preset)}
                    className={`pixel-border pixel-btn flex-1 py-1 text-[8px] transition-colors ${
                      betAmount === preset
                        ? "bg-neon/20 text-neon"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => onStartGame(betAmount)}
              disabled={isPending || !betAmount || Number(betAmount) <= 0}
              className="pixel-border-neon pixel-btn bg-neon/20 px-6 py-3 text-xs text-neon text-glow-neon hover:bg-neon/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isPending ? "STARTING..." : "START GAME"}
            </button>
          </>
        )}
      </div>
    );
  }

  // Picking phase
  return (
    <div className="flex flex-col gap-3">
      <button
        onClick={onCashOut}
        disabled={isPending || picksMade === 0}
        className="pixel-border-gold pixel-btn bg-gold/20 px-6 py-3 text-xs text-gold text-glow-gold hover:bg-gold/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending
          ? "CASHING OUT..."
          : `CASH OUT ${(multiplier / 100).toFixed(2)}x`}
      </button>
      <p className="text-center text-[8px] text-muted-foreground">
        PICK A CANDY OR CASH OUT
      </p>
    </div>
  );
}
