"use client";

import type { GamePhase } from "@/lib/types";
import { MAX_PICKS } from "@/lib/types";
import { t } from "@/lib/i18n";

interface GameControlsProps {
  phase: GamePhase;
  isPending: boolean;
  multiplier: number;
  picksMade: number;
  onCashOut: () => void;
}

export function GameControls({
  phase,
  isPending,
  multiplier,
  picksMade,
  onCashOut,
}: GameControlsProps) {
  if (phase !== "picking") return null;

  return (
    <div className="flex flex-col gap-3 w-full items-center">
      {/* Picks counter */}
      <div className="flex items-center gap-3">
        <span className="text-[9px] text-muted-foreground font-pixel">
          {t.status.picks}
        </span>
        <span className="text-sm text-foreground font-pixel">
          {picksMade} / {MAX_PICKS}
        </span>
      </div>

      {/* Cash out button */}
      <button
        onClick={onCashOut}
        disabled={isPending || picksMade === 0}
        className="pixel-border-gold pixel-btn bg-gold/20 px-8 py-3 text-sm text-gold text-glow-gold font-pixel hover:bg-gold/30 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isPending
          ? t.status.cashingOut
          : `${t.status.cashout} ${(multiplier / 100).toFixed(2)}x`}
      </button>

      <p className="text-center text-[9px] text-muted-foreground font-body">
        {t.status.pickOrCashout}
      </p>
    </div>
  );
}
