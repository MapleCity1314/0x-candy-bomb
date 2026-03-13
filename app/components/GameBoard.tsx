"use client";

import { ConnectButton } from "./ConnectButton";
import { CandyGrid } from "./CandyGrid";
import { GameControls } from "./GameControls";
import { GameStatus } from "./GameStatus";
import { Commentary } from "./Commentary";
import { BettingScreen } from "./BettingScreen";
import { BalancePanel } from "./BalancePanel";
import { EarningsChart } from "./EarningsChart";
import { ToastContainer } from "./ToastContainer";
import { useCandyBomb } from "@/hooks/useCandyBomb";
import { useToast } from "@/hooks/useToast";
import { useGameHistory } from "@/hooks/useGameHistory";
import { parseContractError } from "@/lib/errors";
import { t } from "@/lib/i18n";
import { formatEther } from "viem";
import { useCallback, useEffect, useMemo, useRef } from "react";

export function GameBoard() {
  const { toasts, addToast, removeToast } = useToast();
  const { records, addRecord, totalPnl, winRate, totalGames, bestMultiplier } =
    useGameHistory();

  const handleError = useCallback(
    (error: Error) => {
      addToast(parseContractError(error), "error");
    },
    [addToast],
  );

  const onErrorOption = useMemo(() => ({ onError: handleError }), [handleError]);

  const {
    game,
    phase,
    lastEvent,
    candyStates,
    isConnected,
    isPending,
    pendingAction,
    startGame,
    pickCandy,
    cashOut,
    resetGame,
  } = useCandyBomb(onErrorOption);

  // Track last event for history recording
  const recordedEventRef = useRef<string | null>(null);

  // Record game results
  useEffect(() => {
    if (!lastEvent || !game) return;
    const eventKey = JSON.stringify(lastEvent);
    if (eventKey === recordedEventRef.current) return;

    if (lastEvent.type === "bomb") {
      recordedEventRef.current = eventKey;
      addRecord({
        timestamp: Date.now(),
        bet: formatEther(game.betAmount),
        payout: "0",
        multiplier: 100,
        won: false,
      });
      addToast(t.status.boom, "error");
    } else if (lastEvent.type === "cashout") {
      recordedEventRef.current = eventKey;
      addRecord({
        timestamp: Date.now(),
        bet: formatEther(game.betAmount),
        payout: lastEvent.payout,
        multiplier: lastEvent.multiplier,
        won: true,
      });
      addToast(`${t.status.won} ${lastEvent.payout} ETH`, "success");
    }
  }, [lastEvent, game, addRecord, addToast]);

  const pendingIndex =
    pendingAction?.startsWith("pick-")
      ? parseInt(pendingAction.split("-")[1])
      : null;

  const isPlaying = phase === "picking" || phase === "betting";

  // Handle start game — auto-reset if in ended state
  const handleStartGame = useCallback(
    (betEth: string) => {
      if (phase === "ended") {
        resetGame();
      }
      startGame(betEth);
    },
    [phase, resetGame, startGame],
  );

  return (
    <div className="w-full max-w-6xl mx-auto">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Header */}
      <div className="flex items-center justify-between mb-6 px-2">
        <h1 className="text-lg text-neon text-glow-neon font-pixel">
          {t.game.title}
        </h1>
        <ConnectButton />
      </div>

      {/* Three column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-4">
        {/* Left panel */}
        <div className="flex flex-col gap-4 order-2 lg:order-1">
          {isConnected && <BalancePanel game={game} />}
          <Commentary lastEvent={lastEvent} />
        </div>

        {/* Center — game area */}
        <div className="order-1 lg:order-2">
          <div className="pixel-border bg-card p-6 flex flex-col items-center gap-4 min-h-[500px]">
            {isPlaying ? (
              <>
                <GameStatus phase={phase} game={game} />
                <CandyGrid
                  candyStates={candyStates}
                  onPick={pickCandy}
                  disabled={!isConnected || phase !== "picking" || isPending}
                  pendingIndex={pendingIndex}
                />
                <GameControls
                  phase={phase}
                  isPending={isPending}
                  multiplier={game?.multiplier ?? 100}
                  picksMade={game?.picksMade ?? 0}
                  onCashOut={cashOut}
                />
              </>
            ) : (
              <>
                {/* Show last game result above betting screen */}
                {phase === "ended" && game && (
                  <div className="w-full mb-2">
                    <GameStatus phase={phase} game={game} />
                  </div>
                )}
                <BettingScreen
                  isConnected={isConnected}
                  isPending={isPending}
                  onStartGame={handleStartGame}
                />
              </>
            )}
          </div>
        </div>

        {/* Right panel */}
        <div className="flex flex-col gap-4 order-3">
          <EarningsChart
            records={records}
            totalPnl={totalPnl}
            winRate={winRate}
            totalGames={totalGames}
            bestMultiplier={bestMultiplier}
          />
        </div>
      </div>

      {/* Footer */}
      <p className="text-[7px] text-muted-foreground text-center mt-6 font-body">
        {t.game.testnetWarning}
      </p>
    </div>
  );
}
