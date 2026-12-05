"use client";

import { Activity, CalendarDays, Flame, TrendingUp } from "lucide-react";
import PublicSectionTooltip from "./public-section-tooltips";
type Point = { date: string; points: number };
type Props = { timeline: Point[]; periodLabel?: string; isAllTime?: boolean };
export default function ActivityTrendPanel({
  timeline,
  isAllTime = false,
}: Props) {
  const points = timeline;
  const total = points.reduce((sum, item) => sum + Number(item.points), 0);
  const peak = points.reduce<Point | null>(
    (best, item) => (!best || item.points > best.points ? item : best),
    null,
  );
  const max = Math.max(...points.map((item) => Number(item.points)), 1);
  const activeDays = points.filter((item) => Number(item.points) > 0).length;
  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-col justify-between gap-5 border-b border-line px-5 py-5 sm:flex-row sm:items-end sm:px-7">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-semibold">Contribution activity</h2>
          <PublicSectionTooltip section="velocity" />
        </div>
        <div className="grid grid-cols-3 gap-2 text-right">
          <Summary
            icon={<TrendingUp size={14} />}
            label="Period total"
            value={total.toFixed(2)}
            tone="blue"
          />
          <Summary
            icon={<CalendarDays size={14} />}
            label={isAllTime ? "Active months" : "Active days"}
            value={String(activeDays)}
            tone="green"
          />
          <Summary
            icon={<Flame size={14} />}
            label={isAllTime ? "Peak month" : "Peak day"}
            value={peak ? peak.points.toFixed(2) : "0.00"}
            tone="red"
          />
        </div>
      </div>
      {points.length ? (
        <div className="p-5 sm:p-7">
          <div className="relative h-48 border-b border-line pl-8 sm:h-56 sm:pl-9">
            <div className="pointer-events-none absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between">
              <span className="border-t border-dashed border-line/70" />
              <span className="border-t border-dashed border-line/70" />
              <span className="border-t border-dashed border-line/70" />
              <span className="border-t border-dashed border-line/70" />
              <span className="border-t border-line" />
            </div>
            <div className="absolute bottom-0 left-0 top-0 flex flex-col justify-between py-0.5 text-[10px] text-slate-400">
              <span>{max.toFixed(1)}</span>
              <span>{(max * 0.75).toFixed(1)}</span>
              <span>{(max * 0.5).toFixed(1)}</span>
              <span>{(max * 0.25).toFixed(1)}</span>
              <span>0</span>
            </div>
            <div className="relative flex h-full items-end gap-1 sm:gap-2">
              {points.map((item) => {
                const isPeak = peak?.date === item.date;
                const value = Number(item.points);
                const barColor =
                  value === 0 ? "#334155" : isPeak ? "#DC2626" : "#2563EB";
                return (
                  <div
                    key={item.date}
                    className="group flex h-full flex-1 items-end"
                  >
                    <div
                      className="relative w-full rounded-t-md transition hover:brightness-90"
                      style={{
                        height: `${value > 0 ? Math.max(4, (value / max) * 100) : 0}%`,
                        backgroundColor: barColor,
                      }}
                    >
                      <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#111827] px-2 py-1 text-[10px] text-white shadow-lg group-hover:block">
                        {item.date} · {value.toFixed(2)} pts
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="ml-9 mt-3 flex justify-between gap-3 text-[11px] text-slate-500">
            <span>{formatBucketLabel(points[0]?.date, isAllTime)}</span>
            <span className="hidden sm:inline">
              {formatBucketLabel(
                points[Math.floor(points.length / 2)]?.date,
                isAllTime,
              )}
            </span>
            <span>
              {formatBucketLabel(points[points.length - 1]?.date, isAllTime)}
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <Activity className="text-slate-400" size={25} />
          <p className="mt-3 font-medium">
            No activity recorded for this period.
          </p>
          <p className="muted mt-1 text-sm">
            Try another period after a successful GitHub sync.
          </p>
        </div>
      )}
    </section>
  );
}
function formatBucketLabel(value: string | undefined, isAllTime: boolean) {
  if (!value) return "";
  if (!isAllTime) return value;
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}
function Summary({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "blue" | "green" | "red";
}) {
  const toneClass = {
    blue: "border-t-blue-500 text-blue-400",
    green: "border-t-green-500 text-green-400",
    red: "border-t-red-500 text-red-400",
  }[tone];
  return (
    <div
      className={`min-w-16 rounded-xl border border-slate-700/80 border-t-2 bg-slate-900/90 px-2.5 py-2 shadow-[0_8px_20px_rgba(0,0,0,.16)] sm:min-w-20 ${toneClass}`}
    >
      <span className="flex justify-end">{icon}</span>
      <p className="mt-1 text-sm font-semibold text-slate-100">{value}</p>
      <p className="mt-0.5 text-[10px] text-slate-400">{label}</p>
    </div>
  );
}
