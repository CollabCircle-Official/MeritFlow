"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  GitCommitHorizontal,
  GitPullRequest,
  MessageSquareText,
} from "lucide-react";
import { useEffect, useState } from "react";
import PublicSectionTooltip from "./public-section-tooltips";

type Row = {
  rank: number;
  rankLabel: string;
  member: {
    id: string;
    name: string;
    githubUsername?: string;
    designation?: string | null;
    avatarUrl?: string | null;
  };
  totalPoints: number;
  percentage: number;
  mergedPrs: number;
  merges: number;
  reviews: number;
  comments: number;
  commits: number;
  issues: number;
};
type Props = {
  title: string;
  description: string;
  rows: Row[];
  empty: string;
  colors: string[];
};

export default function MemberContributionPanel({
  title,
  rows,
  empty,
  colors,
}: Props) {
  const [page, setPage] = useState(0);
  const pageSize = 3;
  const total = rows.reduce((sum, row) => sum + row.totalPoints, 0);
  const gradient =
    total > 0
      ? `conic-gradient(${rows.map((row, index) => `${colors[index % colors.length]} ${(rows.slice(0, index).reduce((sum, item) => sum + item.totalPoints, 0) / total) * 100}% ${(rows.slice(0, index + 1).reduce((sum, item) => sum + item.totalPoints, 0) / total) * 100}%`).join(", ")})`
      : "conic-gradient(#E2E8F0 0% 100%)";
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visibleRows = rows.slice(page * pageSize, page * pageSize + pageSize);
  useEffect(() => {
    setPage(0);
  }, [rows]);
  useEffect(() => {
    if (page >= pageCount) setPage(pageCount - 1);
  }, [page, pageCount]);
  return (
    <section className="panel overflow-hidden">
      <div className="border-b border-line px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-semibold">{title}</h2>
          <PublicSectionTooltip section="members" />
        </div>
      </div>
      {!rows.length ? (
        <p className="muted p-7 text-sm">{empty}</p>
      ) : (
        <div className="p-5 sm:p-7">
          <div className="flex h-[220px] items-center justify-center px-2 py-2 sm:h-[270px] sm:px-4 sm:py-3">
            <div
              role="img"
              aria-label="Member contribution share donut chart"
              className="relative h-48 w-48 rounded-full p-6 shadow-[0_18px_38px_rgba(64,86,161,.18)] sm:h-56 sm:w-56 sm:p-7"
              style={{ background: gradient }}
            >
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full border border-white/70 bg-card/95 text-center shadow-[inset_0_1px_8px_rgba(24,32,51,.08)]">
                <span className="muted text-[10px] font-semibold uppercase tracking-[.14em]">
                  Member mix
                </span>
                <strong className="mt-1 text-xl tracking-tight text-ink sm:text-2xl">
                  {total.toFixed(2)}
                </strong>
                <span className="muted text-[10px]">total points</span>
              </div>
            </div>
          </div>
          <div className="mt-7 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Organization members</h3>
              <p className="muted mt-1 text-xs">
                Showing {page * pageSize + 1}–
                {Math.min((page + 1) * pageSize, rows.length)} of {rows.length}
              </p>
            </div>
            {pageCount > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                  disabled={page === 0}
                  aria-label="Previous members"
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
                  aria-label="Next members"
                  className="inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-semibold transition hover:border-azure hover:bg-azure/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
          <div className="mt-3 space-y-3">
            {visibleRows.map((row, index) => {
              const absoluteIndex = page * pageSize + index;
              const hasContribution = row.totalPoints > 0;
              return (
                <Link
                  href={`/members/${row.member.id}`}
                  key={row.member.id}
                  className="group block rounded-2xl border border-slate-700/80 bg-slate-800/75 p-4 transition hover:-translate-y-0.5 hover:border-azure hover:bg-slate-800 hover:shadow-sm"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="w-8 shrink-0 text-sm font-semibold text-azure">
                        {row.rankLabel}
                      </span>
                      <Avatar member={row.member} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {row.member.name}
                        </p>
                        <p className="muted mt-0.5 truncate text-xs">
                          {row.member.designation ||
                            `@${row.member.githubUsername || "GitHub member"}`}
                        </p>
                        <p className="muted mt-0.5 truncate text-[11px]">
                          @{row.member.githubUsername || "username unavailable"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-5 sm:w-[46%] sm:justify-end">
                      {hasContribution ? (
                        <div className="min-w-28 flex-1 sm:flex-none">
                          <div className="flex justify-between text-xs">
                            <span className="muted">Share</span>
                            <span className="font-semibold text-azure">
                              {row.percentage.toFixed(1)}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 rounded-full bg-line">
                            <div
                              className="h-2 rounded-full"
                              style={{
                                width: `${Math.min(100, row.percentage)}%`,
                                backgroundColor:
                                  colors[absoluteIndex % colors.length],
                              }}
                            />
                          </div>
                        </div>
                      ) : (
                        <p className="muted flex-1 text-right text-xs font-semibold sm:text-sm">
                          No Contribution Available
                        </p>
                      )}
                      {hasContribution && (
                        <div className="text-right">
                          <p className="text-lg font-semibold">
                            {row.totalPoints.toFixed(2)}
                          </p>
                          <p className="muted text-[11px]">points</p>
                        </div>
                      )}
                      <ArrowUpRight
                        className="muted shrink-0 transition group-hover:text-azure"
                        size={16}
                      />
                    </div>
                  </div>
                  {hasContribution ? (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3 text-[11px]">
                      <span className="rounded-full bg-azure/10 px-2.5 py-1 text-azure">
                        <GitPullRequest className="mr-1 inline" size={12} />
                        {row.mergedPrs} merged PRs
                      </span>
                      <span className="rounded-full bg-emerald/10 px-2.5 py-1 text-emerald">
                        <GitCommitHorizontal
                          className="mr-1 inline"
                          size={12}
                        />
                        {row.commits} commits
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                        <MessageSquareText className="mr-1 inline" size={12} />
                        {row.issues} issues
                      </span>
                    </div>
                  ) : (
                    <div className="mt-4 border-t border-line pt-3 text-xs font-medium text-slate-500">
                      No Contribution Available
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

function Avatar({ member }: { member: Row["member"] }) {
  const initials = member.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <div
      className="h-11 w-11 shrink-0 rounded-full bg-azure/15 bg-cover bg-center ring-2 ring-white"
      style={
        member.avatarUrl
          ? { backgroundImage: `url(${member.avatarUrl})` }
          : undefined
      }
    >
      {!member.avatarUrl && (
        <span className="flex h-full items-center justify-center text-xs font-semibold text-azure">
          {initials}
        </span>
      )}
    </div>
  );
}
