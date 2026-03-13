"use client";

import { t } from "@/lib/i18n";
import type { GameRecord } from "@/lib/types";

interface EarningsChartProps {
  records: GameRecord[];
  totalPnl: number;
  winRate: number;
  totalGames: number;
  bestMultiplier: number;
}

export function EarningsChart({
  records,
  totalPnl,
  winRate,
  totalGames,
  bestMultiplier,
}: EarningsChartProps) {
  // Take last 20 games
  const recent = records.slice(-20);

  // Build cumulative PnL points
  const points: { x: number; y: number; won: boolean }[] = [];
  let cumulative = 0;
  for (const r of recent) {
    cumulative += parseFloat(r.payout) - parseFloat(r.bet);
    points.push({ x: points.length, y: cumulative, won: r.won });
  }

  // SVG dimensions
  const W = 240;
  const H = 120;
  const PAD = { top: 15, right: 10, bottom: 20, left: 35 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;

  // Scales
  const xMax = Math.max(points.length - 1, 1);
  const yValues = points.map((p) => p.y);
  const yMin = Math.min(0, ...yValues);
  const yMax = Math.max(0, ...yValues);
  const yRange = yMax - yMin || 0.01;

  const scaleX = (i: number) => PAD.left + (i / xMax) * chartW;
  const scaleY = (v: number) =>
    PAD.top + chartH - ((v - yMin) / yRange) * chartH;

  // Polyline string
  const polyline = points
    .map((p) => `${scaleX(p.x).toFixed(1)},${scaleY(p.y).toFixed(1)}`)
    .join(" ");

  // Gradient fill area (polyline closed at bottom)
  const gradientPath =
    points.length > 1
      ? `M ${scaleX(0).toFixed(1)},${scaleY(points[0].y).toFixed(1)} ` +
        points
          .map((p) => `L ${scaleX(p.x).toFixed(1)},${scaleY(p.y).toFixed(1)}`)
          .join(" ") +
        ` L ${scaleX(points.length - 1).toFixed(1)},${scaleY(0).toFixed(1)}` +
        ` L ${scaleX(0).toFixed(1)},${scaleY(0).toFixed(1)} Z`
      : "";

  // Zero line Y
  const zeroY = scaleY(0);

  return (
    <div className="pixel-border bg-card p-4 flex flex-col gap-3">
      <h3 className="text-[9px] text-muted-foreground font-pixel">
        {t.history.title}
      </h3>

      {points.length === 0 ? (
        <div className="flex items-center justify-center h-[120px]">
          <p className="text-[10px] text-muted-foreground font-body">
            {t.history.noData}
          </p>
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const gY = PAD.top + frac * chartH;
            return (
              <line
                key={frac}
                x1={PAD.left}
                y1={gY}
                x2={W - PAD.right}
                y2={gY}
                stroke="#2a2a4a"
                strokeWidth={0.5}
              />
            );
          })}

          {/* Zero line */}
          <line
            x1={PAD.left}
            y1={zeroY}
            x2={W - PAD.right}
            y2={zeroY}
            stroke="#8888aa"
            strokeWidth={0.5}
            strokeDasharray="3,2"
          />

          {/* Gradient fill */}
          {points.length > 1 && (
            <>
              <defs>
                <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00ff41" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#00ff41" stopOpacity={0} />
                </linearGradient>
              </defs>
              <path d={gradientPath} fill="url(#chartFill)" />
            </>
          )}

          {/* Line */}
          {points.length > 1 && (
            <polyline
              points={polyline}
              fill="none"
              stroke="#00ff41"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          )}

          {/* Data points */}
          {points.map((p, i) => (
            <circle
              key={i}
              cx={scaleX(p.x)}
              cy={scaleY(p.y)}
              r={2}
              fill={p.won ? "#00ff41" : "#ff0040"}
            />
          ))}

          {/* Y-axis labels */}
          <text
            x={PAD.left - 3}
            y={PAD.top + 3}
            textAnchor="end"
            fill="#8888aa"
            fontSize={6}
          >
            {yMax.toFixed(3)}
          </text>
          <text
            x={PAD.left - 3}
            y={PAD.top + chartH + 3}
            textAnchor="end"
            fill="#8888aa"
            fontSize={6}
          >
            {yMin.toFixed(3)}
          </text>

          {/* X-axis label */}
          <text
            x={W / 2}
            y={H - 2}
            textAnchor="middle"
            fill="#8888aa"
            fontSize={6}
          >
            {t.history.games} ({recent.length})
          </text>
        </svg>
      )}

      {/* Stats */}
      {totalGames > 0 && (
        <div className="grid grid-cols-3 gap-2 text-center border-t border-border pt-2">
          <div>
            <p
              className={`text-[10px] font-body tabular-nums ${
                totalPnl >= 0 ? "text-neon" : "text-bomb-red"
              }`}
            >
              {totalPnl >= 0 ? "+" : ""}
              {totalPnl.toFixed(4)}
            </p>
            <p className="text-[6px] text-muted-foreground font-pixel">
              {t.history.total}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-gold font-body tabular-nums">
              {(winRate * 100).toFixed(0)}%
            </p>
            <p className="text-[6px] text-muted-foreground font-pixel">
              {t.history.winRate}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-foreground font-body tabular-nums">
              {(bestMultiplier / 100).toFixed(1)}x
            </p>
            <p className="text-[6px] text-muted-foreground font-pixel">
              {t.history.bestMultiplier}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
