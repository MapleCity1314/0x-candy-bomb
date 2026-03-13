"use client";

import { ConnectButton } from "./ConnectButton";
import { CandyGrid } from "./CandyGrid";
import { GameControls } from "./GameControls";
import { GameStatus } from "./GameStatus";
import { Commentary } from "./Commentary";
import { useCandyBomb } from "@/hooks/useCandyBomb";

export function GameBoard() {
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
  } = useCandyBomb();

  const pendingIndex =
    pendingAction?.startsWith("pick-")
      ? parseInt(pendingAction.split("-")[1])
      : null;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Header */}
      <div className="flex w-full items-center justify-between">
        <h1 className="text-lg text-neon text-glow-neon">CANDY BOMB</h1>
        <ConnectButton />
      </div>

      {/* Game card */}
      <div className="pixel-border bg-card p-6 flex flex-col items-center gap-6 w-full max-w-sm">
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
          isConnected={isConnected}
          multiplier={game?.multiplier ?? 100}
          picksMade={game?.picksMade ?? 0}
          onStartGame={startGame}
          onCashOut={cashOut}
          onReset={resetGame}
        />
      </div>

      {/* AI Commentary */}
      <Commentary lastEvent={lastEvent} />

      {/* Footer */}
      <p className="text-[7px] text-muted-foreground text-center max-w-xs">
        SEPOLIA TESTNET ONLY. BLOCKHASH RANDOMNESS — NOT PRODUCTION SAFE.
      </p>
    </div>
  );
}
