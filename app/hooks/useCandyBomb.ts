"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  useAccount,
  usePublicClient,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { decodeEventLog, formatEther, parseEther } from "viem";
import { CANDY_BOMB_ABI, CANDY_BOMB_ADDRESS } from "@/lib/contract";
import type { GameData, GameEvent, GamePhase, CandyState } from "@/lib/types";
import { GRID_SIZE } from "@/lib/types";

interface UseCandyBombOptions {
  onError?: (error: Error) => void;
}

export function useCandyBomb(options?: UseCandyBombOptions) {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const hasDedicatedRpc = Boolean(process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL);
  const hasContractAddress = CANDY_BOMB_ADDRESS !== "0x";
  const [phase, setPhase] = useState<GamePhase>("idle");
  const [lastEvent, setLastEvent] = useState<GameEvent | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [candyStates, setCandyStates] = useState<CandyState[]>(
    Array(GRID_SIZE).fill("hidden"),
  );

  // Stable ref for error callback to avoid effect dependency issues
  const onErrorRef = useRef(options?.onError);
  onErrorRef.current = options?.onError;

  // ── Read game state ───────────────────────────────────────────────────

  const {
    data: gameRaw,
    refetch: refetchGame,
  } = useReadContract({
    address: CANDY_BOMB_ADDRESS,
    abi: CANDY_BOMB_ABI,
    functionName: "getGame",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && hasContractAddress,
      // Avoid hammering public fallback RPC endpoints from the browser.
      refetchInterval: hasDedicatedRpc ? 4000 : false,
    },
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
    error: writeError,
  } = useWriteContract();

  const {
    data: txReceipt,
    isSuccess: txConfirmed,
    isLoading: txPending,
  } = useWaitForTransactionReceipt({ hash: txHash });

  // Surface writeContract errors — use ref for stable deps
  useEffect(() => {
    if (!writeError) return;
    onErrorRef.current?.(writeError);
    setPendingAction(null);
    setPhase((prev) => (prev === "betting" ? "idle" : prev));
    resetWrite();
  }, [writeError, resetWrite]);

  // When tx confirms, apply state updates from receipt logs, then refetch.
  useEffect(() => {
    if (!txConfirmed) return;

    for (const log of txReceipt?.logs ?? []) {
      if (log.address.toLowerCase() !== CANDY_BOMB_ADDRESS.toLowerCase()) continue;

      try {
        const decoded = decodeEventLog({
          abi: CANDY_BOMB_ABI,
          data: log.data,
          topics: log.topics,
        });

        if ("player" in decoded.args && decoded.args.player?.toLowerCase() !== address?.toLowerCase()) {
          continue;
        }

        switch (decoded.eventName) {
          case "GameStarted":
            setPhase("picking");
            setCandyStates(Array(GRID_SIZE).fill("hidden"));
            setLastEvent({
              type: "start",
              betAmount: formatEther(decoded.args.betAmount ?? 0n),
            });
            break;
          case "CandyPicked": {
            const idx = Number(decoded.args.index);
            setCandyStates((prev) => {
              const next = [...prev];
              next[idx] = "safe";
              return next;
            });
            setLastEvent({
              type: "pick",
              index: idx,
              picksMade: Number(decoded.args.picksMade),
              multiplier: Number(decoded.args.multiplier),
            });
            break;
          }
          case "BombHit": {
            const bombBitmap = Number(decoded.args.bombBitmap);
            const hitIdx = Number(decoded.args.index);
            setCandyStates((prev) => {
              const next = [...prev];
              for (let i = 0; i < GRID_SIZE; i++) {
                if ((bombBitmap & (1 << i)) !== 0) next[i] = "bomb";
              }
              next[hitIdx] = "bomb";
              return next;
            });
            setPhase("ended");
            setLastEvent({ type: "bomb", index: hitIdx });
            break;
          }
          case "CashedOut":
            setPhase("ended");
            setLastEvent({
              type: "cashout",
              payout: formatEther(decoded.args.payout ?? 0n),
              multiplier: Number(decoded.args.multiplier),
            });
            break;
        }
      } catch {
        // Ignore unrelated or undecodable logs.
      }
    }

    refetchGame();
    setPendingAction(null);
    resetWrite();
  }, [address, refetchGame, resetWrite, txConfirmed, txReceipt]);

  // ── Sync phase from contract state ────────────────────────────────────
  // This runs on every refetch (including the 4s poll), so it acts as the
  // ultimate fallback to recover from missed events or stuck states.

  useEffect(() => {
    if (!game) {
      // No game data → idle (but don't override "betting" which means tx in flight)
      setPhase((prev) => (prev === "betting" ? prev : "idle"));
      return;
    }
    if (game.active && game.picksMade > 0) {
      setPhase("picking");
      setPendingAction(null);
      setCandyStates((prev) => {
        const next = [...prev];
        let changed = false;
        for (let i = 0; i < GRID_SIZE; i++) {
          if ((game.pickBitmap & (1 << i)) !== 0 && next[i] === "hidden") {
            next[i] = "safe";
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    } else if (game.active && game.picksMade === 0) {
      setPhase("picking");
      setPendingAction(null);
    } else if (!game.active && game.betAmount > 0n) {
      setPhase("ended");
      setPendingAction(null);
      if (game.bombBitmap > 0) {
        setCandyStates((prev) => {
          const next = [...prev];
          let changed = false;
          for (let i = 0; i < GRID_SIZE; i++) {
            if ((game.bombBitmap & (1 << i)) !== 0) {
              if (next[i] !== "bomb") {
                next[i] = "bomb";
                changed = true;
              }
            } else if ((game.pickBitmap & (1 << i)) !== 0) {
              if (next[i] !== "safe") {
                next[i] = "safe";
                changed = true;
              }
            }
          }
          return changed ? next : prev;
        });
      }
    }
  }, [game?.active, game?.betAmount, game?.bombBitmap, game?.pickBitmap, game?.picksMade]);

  // ── Actions ───────────────────────────────────────────────────────────

  const getBufferedGas = useCallback(
    async (
      request:
        | {
            functionName: "startGame";
            value: bigint;
          }
        | {
            functionName: "pickCandy";
            args: [number];
          }
        | {
            functionName: "cashOut";
          },
    ) => {
      if (!publicClient || !address) return undefined;

      const estimate = await publicClient.estimateContractGas(
        {
          address: CANDY_BOMB_ADDRESS,
          abi: CANDY_BOMB_ABI,
          account: address,
          ...request,
        } as Parameters<typeof publicClient.estimateContractGas>[0],
      );

      const buffered = (estimate * 120n) / 100n;
      return buffered > 16_000_000n ? 16_000_000n : buffered;
    },
    [address, publicClient],
  );

  const startGame = useCallback(
    async (betEth: string) => {
      if (!address) return;
      if (!hasDedicatedRpc) {
        onErrorRef.current?.(new Error("NEXT_PUBLIC_SEPOLIA_RPC_URL missing"));
        return;
      }
      if (!hasContractAddress) {
        onErrorRef.current?.(new Error("NEXT_PUBLIC_CONTRACT_ADDRESS missing"));
        return;
      }
      const value = parseEther(betEth);
      setPendingAction("start");
      setPhase("betting");

      try {
        const gas = await getBufferedGas({ functionName: "startGame", value });
        writeContract({
          address: CANDY_BOMB_ADDRESS,
          abi: CANDY_BOMB_ABI,
          functionName: "startGame",
          value,
          ...(gas ? { gas } : {}),
        });
      } catch (error) {
        onErrorRef.current?.(error instanceof Error ? error : new Error("Failed to estimate gas"));
        setPendingAction(null);
        setPhase("idle");
      }
    },
    [address, getBufferedGas, hasContractAddress, hasDedicatedRpc, writeContract],
  );

  const pickCandy = useCallback(
    async (index: number) => {
      if (!address || phase !== "picking") return;
      if (!hasDedicatedRpc) {
        onErrorRef.current?.(new Error("NEXT_PUBLIC_SEPOLIA_RPC_URL missing"));
        return;
      }
      if (!hasContractAddress) {
        onErrorRef.current?.(new Error("NEXT_PUBLIC_CONTRACT_ADDRESS missing"));
        return;
      }
      setPendingAction(`pick-${index}`);

      try {
        const gas = await getBufferedGas({ functionName: "pickCandy", args: [index] });
        writeContract({
          address: CANDY_BOMB_ADDRESS,
          abi: CANDY_BOMB_ABI,
          functionName: "pickCandy",
          args: [index],
          ...(gas ? { gas } : {}),
        });
      } catch (error) {
        onErrorRef.current?.(error instanceof Error ? error : new Error("Failed to estimate gas"));
        setPendingAction(null);
      }
    },
    [address, getBufferedGas, hasContractAddress, hasDedicatedRpc, phase, writeContract],
  );

  const cashOut = useCallback(async () => {
    if (!address || phase !== "picking") return;
    if (!hasDedicatedRpc) {
      onErrorRef.current?.(new Error("NEXT_PUBLIC_SEPOLIA_RPC_URL missing"));
      return;
    }
    if (!hasContractAddress) {
      onErrorRef.current?.(new Error("NEXT_PUBLIC_CONTRACT_ADDRESS missing"));
      return;
    }
    setPendingAction("cashout");

    try {
      const gas = await getBufferedGas({ functionName: "cashOut" });
      writeContract({
        address: CANDY_BOMB_ADDRESS,
        abi: CANDY_BOMB_ABI,
        functionName: "cashOut",
        ...(gas ? { gas } : {}),
      });
    } catch (error) {
      onErrorRef.current?.(error instanceof Error ? error : new Error("Failed to estimate gas"));
      setPendingAction(null);
    }
  }, [address, getBufferedGas, hasContractAddress, hasDedicatedRpc, phase, writeContract]);

  const resetGame = useCallback(() => {
    setPhase("idle");
    setLastEvent(null);
    setCandyStates(Array(GRID_SIZE).fill("hidden"));
    setPendingAction(null);
    resetWrite();
  }, [resetWrite]);

  return {
    game,
    phase,
    lastEvent,
    candyStates,
    isConnected,
    address,
    isPending: txPending || !!pendingAction,
    pendingAction,
    startGame,
    pickCandy,
    cashOut,
    resetGame,
  };
}
