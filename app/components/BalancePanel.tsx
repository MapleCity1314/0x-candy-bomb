"use client";

import { useAccount, useBalance } from "wagmi";
import { formatEther } from "viem";
import { t } from "@/lib/i18n";
import type { GameData } from "@/lib/types";

interface BalancePanelProps {
  game: GameData | null;
}

export function BalancePanel({ game }: BalancePanelProps) {
  const { address } = useAccount();
  const { data: balanceData } = useBalance({ address });

  const balanceDisplay = balanceData
    ? parseFloat(balanceData.formatted).toFixed(4)
    : "—";

  const betDisplay = game?.betAmount ? formatEther(game.betAmount) : null;
  const multiplierDisplay = game
    ? (game.multiplier / 100).toFixed(2)
    : null;
  const expectedPayout =
    game?.betAmount && game.multiplier
      ? formatEther((game.betAmount * BigInt(game.multiplier)) / 100n)
      : null;

  return (
    <div className="pixel-border bg-card p-4 flex flex-col gap-4">
      <h3 className="text-[9px] text-muted-foreground font-pixel">
        {t.balance.title}
      </h3>

      {/* ETH Balance */}
      <div className="text-center">
        <p className="text-xl text-neon text-glow-neon font-body font-bold tabular-nums">
          {balanceDisplay}
        </p>
        <p className="text-[8px] text-muted-foreground font-pixel">
          {t.balance.eth}
        </p>
      </div>

      {/* Current game info */}
      <div className="flex flex-col gap-2 border-t border-border pt-3">
        <div className="flex justify-between items-center">
          <span className="text-[8px] text-muted-foreground font-body">
            {t.balance.currentBet}
          </span>
          <span className="text-[10px] text-foreground font-body tabular-nums">
            {betDisplay ? `${betDisplay} ETH` : t.balance.noBet}
          </span>
        </div>

        {game?.active && (
          <>
            <div className="flex justify-between items-center">
              <span className="text-[8px] text-muted-foreground font-body">
                {t.balance.currentMultiplier}
              </span>
              <span className="text-[10px] text-gold font-body tabular-nums">
                {multiplierDisplay}x
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[8px] text-muted-foreground font-body">
                {t.balance.expectedPayout}
              </span>
              <span className="text-[10px] text-neon text-glow-neon font-body tabular-nums">
                {expectedPayout} ETH
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
