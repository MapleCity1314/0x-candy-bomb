"use client";

import type { CandyState } from "@/lib/types";
import { GRID_SIZE } from "@/lib/types";
import { cn } from "@/lib/utils";

const CANDY_EMOJIS = ["🍬", "🍭", "🍫", "🧁", "🍩", "🍪", "🎂", "🍰", "🍡"];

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
    <div className="grid grid-cols-3 gap-3">
      {Array.from({ length: GRID_SIZE }, (_, i) => {
        const state = candyStates[i];
        const isPending = pendingIndex === i;

        return (
          <button
            key={i}
            onClick={() => onPick(i)}
            disabled={disabled || state !== "hidden"}
            className={cn(
              "flex h-20 w-20 items-center justify-center text-3xl transition-all duration-200",
              "pixel-btn select-none",
              state === "hidden" &&
                !disabled &&
                "pixel-border bg-secondary hover:bg-accent cursor-pointer active:scale-95",
              state === "hidden" &&
                disabled &&
                "pixel-border bg-muted cursor-not-allowed opacity-50",
              state === "safe" &&
                "pixel-border-neon bg-neon/10 cursor-default",
              state === "bomb" &&
                "pixel-border-red bg-bomb-red/20 cursor-default",
              isPending && "animate-pulse pixel-border-gold",
            )}
          >
            {state === "hidden" && !isPending && (
              <span className="opacity-60">?</span>
            )}
            {state === "hidden" && isPending && (
              <span className="animate-spin">⏳</span>
            )}
            {state === "safe" && (
              <span>{CANDY_EMOJIS[i]}</span>
            )}
            {state === "bomb" && (
              <span>💣</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
