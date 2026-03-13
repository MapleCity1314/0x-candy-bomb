"use client";

import { useState } from "react";
import { ConnectButton } from "./ConnectButton";
import { t } from "@/lib/i18n";
import { MULTIPLIER_TABLE } from "@/lib/types";

interface BettingScreenProps {
  isConnected: boolean;
  isPending: boolean;
  onStartGame: (betEth: string) => void;
}

const BET_PRESETS = ["0.001", "0.005", "0.01"];

export function BettingScreen({
  isConnected,
  isPending,
  onStartGame,
}: BettingScreenProps) {
  const [betAmount, setBetAmount] = useState("0.01");

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center gap-8 py-12">
        <div className="text-center">
          <h1 className="text-2xl text-neon text-glow-neon font-pixel mb-3">
            {t.game.title}
          </h1>
          <p className="text-sm text-muted-foreground font-body">
            {t.game.subtitle}
          </p>
        </div>
        <ConnectButton />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-8 py-8">
      {/* Title */}
      <div className="text-center">
        <h1 className="text-2xl text-neon text-glow-neon font-pixel mb-3">
          {t.game.title}
        </h1>
        <p className="text-sm text-muted-foreground font-body">
          {t.game.subtitle}
        </p>
        <p className="text-xs text-muted-foreground font-body mt-1">
          {t.game.description}
        </p>
      </div>

      {/* Bet input */}
      <div className="flex flex-col gap-3 w-full max-w-[260px]">
        <label className="text-[9px] text-muted-foreground font-pixel">
          {t.betting.title} (ETH)
        </label>
        <input
          type="number"
          step="0.001"
          min="0.001"
          value={betAmount}
          onChange={(e) => setBetAmount(e.target.value)}
          className="pixel-border bg-secondary text-center text-sm font-body h-12 w-full text-foreground focus:outline-none px-3"
          placeholder={t.betting.placeholder}
        />
        <div className="flex gap-2">
          {BET_PRESETS.map((preset) => (
            <button
              key={preset}
              onClick={() => setBetAmount(preset)}
              className={`pixel-border pixel-btn flex-1 py-2 text-[9px] font-pixel transition-colors ${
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

      {/* Start button */}
      <button
        onClick={() => onStartGame(betAmount)}
        disabled={isPending || !betAmount || Number(betAmount) <= 0}
        className="pixel-border-neon pixel-btn bg-neon/20 px-10 py-4 text-sm text-neon text-glow-neon font-pixel hover:bg-neon/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending ? t.betting.starting : t.betting.start}
      </button>

      {/* Multiplier preview */}
      <div className="w-full max-w-[300px]">
        <p className="text-[8px] text-muted-foreground font-pixel text-center mb-2">
          {t.betting.previewTitle}
        </p>
        <div className="flex gap-1 justify-center">
          {MULTIPLIER_TABLE.slice(1).map((mult, i) => (
            <div
              key={i}
              className="flex flex-col items-center gap-1"
            >
              <div className="w-8 h-6 pixel-border bg-secondary flex items-center justify-center">
                <span className="text-[7px] text-gold font-pixel">
                  {(mult / 100).toFixed(1)}x
                </span>
              </div>
              <span className="text-[6px] text-muted-foreground font-pixel">
                {i + 1}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
