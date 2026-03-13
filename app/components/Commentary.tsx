"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { GameEvent } from "@/lib/types";

interface CommentaryProps {
  lastEvent: GameEvent | null;
}

export function Commentary({ lastEvent }: CommentaryProps) {
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const lastEventRef = useRef<string | null>(null);

  const fetchCommentary = useCallback(async (event: GameEvent) => {
    setIsLoading(true);
    setText("");

    try {
      const res = await fetch("/api/commentary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
      });

      if (!res.ok || !res.body) {
        setIsLoading(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let result = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        result += decoder.decode(value, { stream: true });
        setText(result);
      }
    } catch {
      // Silently fail — commentary is non-critical
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!lastEvent) return;
    const eventKey = JSON.stringify(lastEvent);
    if (eventKey === lastEventRef.current) return;
    lastEventRef.current = eventKey;
    fetchCommentary(lastEvent);
  }, [lastEvent, fetchCommentary]);

  if (!text && !isLoading) return null;

  return (
    <div className="pixel-border bg-card/80 p-3 w-full max-w-sm">
      <div className="flex items-start gap-2">
        <span className="text-sm shrink-0">🎙️</span>
        <p className="text-[9px] leading-relaxed text-foreground min-h-[2em]">
          {isLoading && !text ? (
            <span className="text-muted-foreground animate-pulse">...</span>
          ) : (
            text
          )}
        </p>
      </div>
    </div>
  );
}
