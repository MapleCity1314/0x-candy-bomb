"use client";

import type { Toast } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-xs">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "pixel-border px-4 py-3 text-[10px] font-body animate-slideIn cursor-pointer",
            toast.type === "success" && "bg-neon/10 text-neon",
            toast.type === "error" && "bg-bomb-red/10 text-bomb-red",
            toast.type === "info" && "bg-card text-foreground",
          )}
          onClick={() => onRemove(toast.id)}
        >
          <span className="mr-2">
            {toast.type === "success" && "✓"}
            {toast.type === "error" && "✗"}
            {toast.type === "info" && "ℹ"}
          </span>
          {toast.message}
        </div>
      ))}
    </div>
  );
}
