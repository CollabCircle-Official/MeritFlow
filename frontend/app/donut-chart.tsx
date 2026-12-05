"use client";

import { useState } from "react";

export type DonutSegment = {
  label: string;
  value: number;
  color: string;
};

export function distinctColor(index: number) {
  const hue = (214 + index * 137.508) % 360;
  const lightness = index % 3 === 0 ? 58 : index % 3 === 1 ? 52 : 64;
  return `hsl(${hue.toFixed(2)} 78% ${lightness}%)`;
}

export default function DonutChart({
  segments,
  total,
  centerLabel,
}: {
  segments: DonutSegment[];
  total: number;
  centerLabel: string;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const activeIndex = selectedIndex ?? hoveredIndex;
  const active = activeIndex === null ? null : segments[activeIndex];
  const activeStart =
    activeIndex === null || total === 0
      ? 0
      : (segments
          .slice(0, activeIndex)
          .reduce((sum, item) => sum + item.value, 0) /
          total) *
        100;
  const activeShare = active && total > 0 ? (active.value / total) * 100 : 0;
  const midpointAngle = -90 + (activeStart + activeShare / 2) * 3.6;
  const detailSide =
    Math.cos((midpointAngle * Math.PI) / 180) < 0 ? "left" : "right";
  let offset = 0;

  return (
    <div className="relative flex min-h-[220px] w-full max-w-3xl flex-col items-center justify-center sm:min-h-[270px]">
      <div className="relative h-56 w-56 sm:h-64 sm:w-64">
        <svg
          viewBox="0 0 100 100"
          role="img"
          aria-label={`${centerLabel} contribution donut chart`}
          className="h-full w-full drop-shadow-[0_18px_28px_rgba(0,0,0,.25)]"
        >
          <circle
            cx="50"
            cy="50"
            r="36"
            pathLength="100"
            fill="none"
            stroke="#273449"
            strokeWidth="18"
          />
          {total > 0 &&
            segments.map((segment, index) => {
              const share = (segment.value / total) * 100;
              const start = offset;
              offset += share;
              const isActive = activeIndex === index;
              const hasSelection = activeIndex !== null;
              const isSelected = selectedIndex === index;
              return (
                <circle
                  key={`${segment.label}-${index}`}
                  cx="50"
                  cy="50"
                  r="36"
                  pathLength="100"
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={isActive ? 21 : 18}
                  strokeDasharray={`${share} ${100 - share}`}
                  strokeDashoffset={-start}
                  strokeLinecap="butt"
                  transform="rotate(-90 50 50)"
                  className="cursor-pointer transition-[opacity,stroke-width] duration-200"
                  style={{ opacity: hasSelection && !isActive ? 0.32 : 1 }}
                  tabIndex={0}
                  aria-label={`${segment.label}: ${segment.value.toFixed(2)} points, ${share.toFixed(1)}%`}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                  onClick={() => setSelectedIndex(isSelected ? null : index)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedIndex(isSelected ? null : index);
                    }
                  }}
                />
              );
            })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-full text-center">
          <span className="max-w-[8rem] truncate text-[10px] font-semibold uppercase tracking-[.14em] text-slate-400">
            {centerLabel}
          </span>
          <strong className="mt-1 max-w-[10rem] truncate text-xl tracking-tight text-slate-100 sm:text-2xl">
            {total.toFixed(2)}
          </strong>
          <span className="text-[10px] text-slate-400">total points</span>
        </div>
      </div>
      {active && (
        <DetailCard
          segment={active}
          share={activeShare}
          side={detailSide}
          mobile
        />
      )}
      {active && (
        <div
          className={`absolute top-1/2 hidden -translate-y-1/2 sm:block ${detailSide === "left" ? "left-0" : "right-0"}`}
        >
          <DetailCard segment={active} share={activeShare} side={detailSide} />
        </div>
      )}
    </div>
  );
}

function DetailCard({
  segment,
  share,
  side,
  mobile = false,
}: {
  segment: DonutSegment;
  share: number;
  side: "left" | "right";
  mobile?: boolean;
}) {
  return (
    <div
      className={`${mobile ? "mt-3 w-[min(90vw,18rem)] sm:hidden" : "w-44"} rounded-xl border border-slate-600/80 bg-slate-950/95 p-3 shadow-[0_14px_32px_rgba(0,0,0,.28)] ${side === "left" ? "text-left" : "text-right"}`}
    >
      <div
        className={`flex items-center gap-2 ${side === "right" ? "justify-end" : ""}`}
      >
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: segment.color }}
        />
        <p className="truncate text-xs font-semibold text-slate-100">
          {segment.label}
        </p>
      </div>
      <p className="mt-2 text-lg font-semibold text-slate-100">
        {segment.value.toFixed(2)} pts
      </p>
      <p className="text-[11px] text-slate-400">
        {share.toFixed(1)}% of total contribution
      </p>
    </div>
  );
}
