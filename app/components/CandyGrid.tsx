"use client";

import type { CandyState } from "@/lib/types";
import { GRID_SIZE } from "@/lib/types";
import { CANDY_POSITIONS } from "@/lib/candy-positions";
import { cn } from "@/lib/utils";

interface CandyGridProps {
  candyStates: CandyState[];
  onPick: (index: number) => void;
  disabled: boolean;
  pendingIndex: number | null;
}

export function CandyGrid({
  candyStates,
  onPick,
  disabled,
  pendingIndex,
}: CandyGridProps) {
  return (
    <div className="relative w-full min-h-[400px]">
      {Array.from({ length: GRID_SIZE }, (_, i) => {
        const state = candyStates[i];
        const pos = CANDY_POSITIONS[i];
        const isPending = pendingIndex === i;

        return (
          <button
            key={i}
            onClick={() => onPick(i)}
            disabled={disabled || state !== "hidden"}
            className={cn(
              "absolute flex items-center justify-center w-16 h-16 text-3xl transition-all duration-300 select-none",
              state === "hidden" && !disabled && "cursor-pointer hover:scale-110 active:scale-95",
              state === "hidden" && disabled && "cursor-not-allowed opacity-40",
              state === "hidden" && !disabled && !isPending && "animate-float",
              state === "safe" && "candy-safe",
              state === "bomb" && "animate-explode",
              isPending && "animate-pulse",
            )}
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transform: `translate(-50%, -50%) rotate(${pos.rotate}deg)`,
            }}
          >
            {state === "hidden" && !isPending && (
              <span
                className="drop-shadow-lg"
                style={{ filter: "brightness(0.8) saturate(0.5)" }}
              >
                {pos.emoji}
              </span>
            )}
            {state === "hidden" && isPending && (
              <span className="animate-spin text-2xl">⏳</span>
            )}
            {state === "safe" && (
              <span className="relative">
                <span className="drop-shadow-lg">{pos.emoji}</span>
                <span className="absolute -top-1 -right-1 text-xs">✅</span>
              </span>
            )}
            {state === "bomb" && (
              <span className="text-4xl">💥</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
