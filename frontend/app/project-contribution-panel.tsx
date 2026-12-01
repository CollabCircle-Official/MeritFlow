"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import PublicSectionTooltip from "./public-section-tooltips";
type Segment = {
  id?: string;
  label: string;
  value: number;
  records?: number;
  totalCommits?: number;
  verifiedCommits?: number;
  unverifiedCommits?: number;
  allTime?: number;
};
type Props = {
  title: string;
  description: string;
  segments: Segment[];
  empty: string;
};
const colors = [
  "#4056A1",
  "#5E78C7",
  "#8A6FB0",
  "#B68C4A",
  "#607D8B",
  "#7C8AAB",
];
export default function ProjectContributionPanel({
  title,
  segments,
  empty,
}: Props) {
  const [page, setPage] = useState(0);
  const pageSize = 5;
  const total = segments.reduce((sum, item) => sum + item.value, 0);
  const ranked = [...segments].sort((a, b) => b.value - a.value);
  const pageCount = Math.max(1, Math.ceil(ranked.length / pageSize));
  const visibleRanked = useMemo(
    () => ranked.slice(page * pageSize, page * pageSize + pageSize),
    [page, ranked],
  );
  useEffect(() => {
    setPage(0);
  }, [segments]);
  useEffect(() => {
    if (page >= pageCount) setPage(pageCount - 1);
  }, [page, pageCount]);
  const max = Math.max(...ranked.map((item) => item.value), 1);
  const wave = ranked.length
    ? ranked.map((item, index) => {
        const angle = -90 + (index / Math.max(ranked.length - 1, 1)) * 180;
        const radius = 70 + (item.value / max) * 34;
        const x = 150 + Math.cos((angle * Math.PI) / 180) * radius;
        const y = 132 + Math.sin((angle * Math.PI) / 180) * radius;
        return {
          ...item,
          x,
          y,
          color: colors[index % colors.length],
          share: total ? (item.value / total) * 100 : 0,
        };
      })
    : [];
  return (
    <section className="panel overflow-hidden">
      <div className="border-b border-line px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-semibold">{title}</h2>
          <PublicSectionTooltip section="repositories" />
        </div>
      </div>
      {!segments.length ? (
        <p className="muted p-7 text-sm">{empty}</p>
      ) : (
        <div className="p-5 sm:p-7">
          <div className="flex min-h-[260px] items-center rounded-2xl border border-line bg-white/45 p-4 sm:min-h-[320px] sm:p-7">
            <svg
              viewBox="0 0 300 170"
              role="img"
              aria-label="Relative project contribution graph"
              className="h-auto min-h-[220px] w-full sm:min-h-[280px]"
            >
              <path
                d="M35 132 Q90 50 150 132 T265 132"
                fill="none"
                stroke="#E4DED4"
                strokeWidth="2"
              />
              <path
                d="M62 132 Q105 82 150 132 T238 132"
                fill="none"
                stroke="#E4DED4"
                strokeWidth="1.5"
                strokeDasharray="4 5"
              />
              {wave.map((item) => (
                <g key={item.label}>
                  <line
                    x1="150"
                    y1="132"
                    x2={item.x}
                    y2={item.y}
                    stroke={item.color}
                    strokeOpacity=".3"
                    strokeWidth="2"
                  />
                  <circle
                    cx={item.x}
                    cy={item.y}
                    r={Math.max(5, 5 + (item.value / max) * 7)}
                    fill={item.color}
                  />
                  <text
                    x={item.x}
                    y={item.y - 12}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#687386"
                  >
                    {item.share.toFixed(0)}%
                  </text>
                </g>
              ))}
              <circle cx="150" cy="132" r="5" fill="#172033" />
              <text
                x="150"
                y="158"
                textAnchor="middle"
                fontSize="10"
                fill="#687386"
              >
                {total.toFixed(2)} total points
              </text>
            </svg>
          </div>
          <div className="mt-7 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Projects</h3>
              <p className="muted mt-1 text-xs">
                Showing {page * pageSize + 1}–
                {Math.min((page + 1) * pageSize, ranked.length)} of{" "}
                {ranked.length}
              </p>
            </div>
            {pageCount > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                  disabled={page === 0}
                  aria-label="Previous projects"
                  className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-semibold transition hover:border-azure hover:bg-azure/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={14} aria-hidden="true" /> Previous
                </button>
                <span className="muted min-w-12 text-center text-xs">
                  {page + 1} / {pageCount}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(pageCount - 1, current + 1))
                  }
                  disabled={page === pageCount - 1}
                  aria-label="Next projects"
                  className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-semibold transition hover:border-azure hover:bg-azure/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
          <div className="mt-3 divide-y divide-line">
            {visibleRanked.map((segment, index) => {
              const absoluteIndex = page * pageSize + index;
              const share = total ? (segment.value / total) * 100 : 0;
              return (
                <Link
                  href={segment.id ? `/projects/${segment.id}` : "#"}
                  key={segment.label}
                  className="group block py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{
                        backgroundColor: colors[absoluteIndex % colors.length],
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3">
                        <span className="truncate font-medium">
                          {segment.label}
                        </span>
                        <span className="font-semibold text-emerald">
                          {segment.value.toFixed(2)} pts
                        </span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-line">
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${Math.max(segment.value ? 2 : 0, (segment.value / max) * 100)}%`,
                            backgroundColor:
                              colors[absoluteIndex % colors.length],
                          }}
                        />
                      </div>
                      <div className="muted mt-1 flex flex-wrap gap-x-3 text-xs">
                        <span>{share.toFixed(1)}% of total</span>
                        <span>Total {segment.totalCommits || 0} commits</span>
                        <span>
                          {segment.verifiedCommits || 0} verified ·{" "}
                          {segment.unverifiedCommits || 0} unverified
                        </span>
                        {segment.value === 0 && segment.allTime ? (
                          <span>{segment.allTime.toFixed(2)} pts all time</span>
                        ) : null}
                      </div>
                    </div>
                    <ArrowUpRight
                      className="muted shrink-0 transition group-hover:text-azure"
                      size={15}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
