"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import type { GameEvent } from "@/lib/types";
import { t } from "@/lib/i18n";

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
    <div className="pixel-border bg-card/80 p-4">
      <div className="flex items-start gap-2">
        <span className="text-lg shrink-0">🎙️</span>
        <p className="text-[10px] leading-relaxed text-foreground font-body min-h-[2em]">
          {isLoading && !text ? (
            <span className="text-muted-foreground animate-pulse">
              {t.commentary.loading}
            </span>
          ) : (
            text
          )}
        </p>
      </div>
    </div>
  );
}
