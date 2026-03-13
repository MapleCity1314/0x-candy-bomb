"use client";

import { useState, useCallback, useEffect } from "react";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
  useWatchContractEvent,
} from "wagmi";
import { parseEther, formatEther } from "viem";
import { CANDY_BOMB_ABI, CANDY_BOMB_ADDRESS } from "@/lib/contract";
import type { GameData, GameEvent, GamePhase, CandyState } from "@/lib/types";
import { GRID_SIZE } from "@/lib/types";

export function useCandyBomb() {
  const { address, isConnected } = useAccount();
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [lastEvent, setLastEvent] = useState<GameEvent | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [candyStates, setCandyStates] = useState<CandyState[]>(
    Array(GRID_SIZE).fill("hidden"),
  );

  // ── Read game state ───────────────────────────────────────────────────

  const {
    data: gameRaw,
    refetch: refetchGame,
  } = useReadContract({
    address: CANDY_BOMB_ADDRESS,
    abi: CANDY_BOMB_ABI,
    functionName: "getGame",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  const game: GameData | null = gameRaw
    ? {
        betAmount: gameRaw[0],
        multiplier: Number(gameRaw[1]),
        picksMade: Number(gameRaw[2]),
        bombBitmap: Number(gameRaw[3]),
        pickBitmap: Number(gameRaw[4]),
        active: gameRaw[5],
      }
    : null;

  // ── Write contract ────────────────────────────────────────────────────

  const {
    writeContract,
    data: txHash,
    reset: resetWrite,
  } = useWriteContract();

  const { isSuccess: txConfirmed, isLoading: txPending } =
    useWaitForTransactionReceipt({ hash: txHash });

  // When tx confirms, refetch game state and clear pending action
  useEffect(() => {
    if (txConfirmed) {
      refetchGame();
      setPendingAction(null);
      resetWrite();
    }
  }, [txConfirmed, refetchGame, resetWrite]);

  // ── Watch events ──────────────────────────────────────────────────────

  useWatchContractEvent({
    address: CANDY_BOMB_ADDRESS,
    abi: CANDY_BOMB_ABI,
    eventName: "GameStarted",
    onLogs(logs) {
      for (const log of logs) {
        if (log.args.player?.toLowerCase() === address?.toLowerCase()) {
          setPhase("picking");
          setCandyStates(Array(GRID_SIZE).fill("hidden"));
          setLastEvent({
            type: "start",
            betAmount: formatEther(log.args.betAmount ?? 0n),
          });
          refetchGame();
        }
      }
    },
  });

  useWatchContractEvent({
    address: CANDY_BOMB_ADDRESS,
    abi: CANDY_BOMB_ABI,
    eventName: "CandyPicked",
    onLogs(logs) {
      for (const log of logs) {
        if (log.args.player?.toLowerCase() === address?.toLowerCase()) {
          const idx = Number(log.args.index);
          setCandyStates((prev) => {
            const next = [...prev];
            next[idx] = "safe";
            return next;
          });
          setLastEvent({
            type: "pick",
            index: idx,
            picksMade: Number(log.args.picksMade),
            multiplier: Number(log.args.multiplier),
          });
          refetchGame();
        }
      }
    },
  });

  useWatchContractEvent({
    address: CANDY_BOMB_ADDRESS,
    abi: CANDY_BOMB_ABI,
    eventName: "BombHit",
    onLogs(logs) {
      for (const log of logs) {
        if (log.args.player?.toLowerCase() === address?.toLowerCase()) {
          const bombBitmap = Number(log.args.bombBitmap);
          const hitIdx = Number(log.args.index);
          setCandyStates((prev) => {
            const next = [...prev];
            // Reveal all bombs
            for (let i = 0; i < GRID_SIZE; i++) {
              if ((bombBitmap & (1 << i)) !== 0) {
                next[i] = "bomb";
              }
            }
            // The hit candy is definitely a bomb
            next[hitIdx] = "bomb";
            return next;
          });
          setPhase("ended");
          setLastEvent({ type: "bomb", index: hitIdx });
          refetchGame();
        }
      }
    },
  });

  useWatchContractEvent({
    address: CANDY_BOMB_ADDRESS,
    abi: CANDY_BOMB_ABI,
    eventName: "CashedOut",
    onLogs(logs) {
      for (const log of logs) {
        if (log.args.player?.toLowerCase() === address?.toLowerCase()) {
          setPhase("ended");
          setLastEvent({
            type: "cashout",
            payout: formatEther(log.args.payout ?? 0n),
            multiplier: Number(log.args.multiplier),
          });
          refetchGame();
        }
      }
    },
  });

  // ── Sync phase from contract state ────────────────────────────────────

  useEffect(() => {
    if (!game) {
      setPhase("idle");
      return;
    }
    if (game.active && game.picksMade > 0) {
      setPhase("picking");
      // Restore candy states from pickBitmap
      setCandyStates((prev) => {
        const next = [...prev];
        for (let i = 0; i < GRID_SIZE; i++) {
          if ((game.pickBitmap & (1 << i)) !== 0 && next[i] === "hidden") {
            next[i] = "safe";
          }
        }
        return next;
      });
    } else if (game.active && game.picksMade === 0) {
      setPhase("picking");
    } else if (!game.active && game.betAmount > 0n) {
      setPhase("ended");
      // Reveal bombs from bitmap
      if (game.bombBitmap > 0) {
        setCandyStates((prev) => {
          const next = [...prev];
          for (let i = 0; i < GRID_SIZE; i++) {
            if ((game.bombBitmap & (1 << i)) !== 0) {
              next[i] = "bomb";
            } else if ((game.pickBitmap & (1 << i)) !== 0) {
              next[i] = "safe";
            }
          }
          return next;
        });
      }
    }
  }, [game?.active, game?.picksMade, game?.betAmount, game?.pickBitmap, game?.bombBitmap]);

  // ── Actions ───────────────────────────────────────────────────────────

  const startGame = useCallback(
    (betEth: string) => {
      if (!address) return;
      setPendingAction("start");
      setPhase("betting");
      writeContract({
        address: CANDY_BOMB_ADDRESS,
        abi: CANDY_BOMB_ABI,
        functionName: "startGame",
        value: parseEther(betEth),
      });
    },
    [address, writeContract],
  );

  const pickCandy = useCallback(
    (index: number) => {
      if (!address || phase !== "picking") return;
      setPendingAction(`pick-${index}`);
      writeContract({
        address: CANDY_BOMB_ADDRESS,
        abi: CANDY_BOMB_ABI,
        functionName: "pickCandy",
        args: [index],
      });
    },
    [address, phase, writeContract],
  );

  const cashOut = useCallback(() => {
    if (!address || phase !== "picking") return;
    setPendingAction("cashout");
    writeContract({
      address: CANDY_BOMB_ADDRESS,
      abi: CANDY_BOMB_ABI,
      functionName: "cashOut",
    });
  }, [address, phase, writeContract]);

  const resetGame = useCallback(() => {
    setPhase("idle");
    setLastEvent(null);
    setCandyStates(Array(GRID_SIZE).fill("hidden"));
    setPendingAction(null);
    resetWrite();
  }, [resetWrite]);

  return {
    // State
    game,
    phase,
    lastEvent,
    candyStates,
    isConnected,
    address,
    // Loading
    isPending: txPending || !!pendingAction,
    pendingAction,
    // Actions
    startGame,
    pickCandy,
    cashOut,
    resetGame,
  };
}
