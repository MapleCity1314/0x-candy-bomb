"use client";

import { useState, useCallback, useEffect } from "react";
import type { GameRecord } from "@/lib/types";

const STORAGE_KEY = "candy-bomb-history";

function loadRecords(): GameRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as GameRecord[]) : [];
  } catch {
    return [];
  }
}

export function useGameHistory() {
  const [records, setRecords] = useState<GameRecord[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    setRecords(loadRecords());
  }, []);

  const addRecord = useCallback((record: GameRecord) => {
    setRecords((prev) => {
      const next = [...prev, record];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  // Computed stats
  const totalPnl = records.reduce((sum, r) => {
    const pnl = parseFloat(r.payout) - parseFloat(r.bet);
    return sum + pnl;
  }, 0);

  const winCount = records.filter((r) => r.won).length;
  const winRate = records.length > 0 ? winCount / records.length : 0;
  const bestMultiplier = records.reduce(
    (max, r) => (r.multiplier > max ? r.multiplier : max),
    0,
  );

  return {
    records,
    addRecord,
    totalPnl,
    winRate,
    bestMultiplier,
    totalGames: records.length,
  };
}
