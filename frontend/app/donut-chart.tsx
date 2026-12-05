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
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex === null ? null : segments[activeIndex];
  let offset = 0;

  return (
    <div className="relative h-56 w-56 sm:h-64 sm:w-64">
      <svg
        viewBox="0 0 100 100"
        role="img"
        aria-label={`${centerLabel} contribution donut chart`}
        className="h-full w-full -rotate-0 drop-shadow-[0_18px_28px_rgba(0,0,0,.25)]"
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
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                onFocus={() => setActiveIndex(index)}
                onBlur={() => setActiveIndex(null)}
                onClick={() => setActiveIndex(isActive ? null : index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActiveIndex(isActive ? null : index);
                  }
                }}
              />
            );
          })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-full text-center">
        <span className="max-w-[8rem] truncate text-[10px] font-semibold uppercase tracking-[.14em] text-slate-400">
          {active?.label || centerLabel}
        </span>
        <strong className="mt-1 max-w-[10rem] truncate text-xl tracking-tight text-slate-100 sm:text-2xl">
          {(active?.value ?? total).toFixed(2)}
        </strong>
        <span className="text-[10px] text-slate-400">
          {active && total > 0
            ? `${((active.value / total) * 100).toFixed(1)}% share`
            : "total points"}
        </span>
      </div>
    </div>
  );
}
