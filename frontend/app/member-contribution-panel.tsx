"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  GitCommitHorizontal,
  GitPullRequest,
  MessageSquareText,
} from "lucide-react";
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
  const total = rows.reduce((sum, row) => sum + row.totalPoints, 0);
  const gradient =
    total > 0
      ? `conic-gradient(${rows.map((row, index) => `${colors[index % colors.length]} ${(rows.slice(0, index).reduce((sum, item) => sum + item.totalPoints, 0) / total) * 100}% ${(rows.slice(0, index + 1).reduce((sum, item) => sum + item.totalPoints, 0) / total) * 100}%`).join(", ")})`
      : undefined;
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
        <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[240px_1fr] lg:items-start">
          <div className="flex flex-col items-center lg:sticky lg:top-24">
            <div
              className="relative h-52 w-52 rounded-full p-8"
              style={{ background: gradient }}
            >
              <div className="flex h-full w-full items-center justify-center rounded-full bg-card text-center shadow-inner">
                <div>
                  <p className="text-3xl font-semibold tracking-tight">
                    {total.toFixed(2)}
                  </p>
                  <p className="muted mt-1 text-xs uppercase tracking-[.12em]">
                    merit points
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-5 text-center">
              <p className="font-semibold">
                {rows.length} contributing member{rows.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="mt-5 flex max-w-[220px] flex-wrap justify-center gap-x-3 gap-y-2">
              {rows.slice(0, 6).map((row, index) => (
                <span
                  key={row.member.id}
                  className="flex items-center gap-1.5 text-[11px] text-slate-600"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  />
                  {row.member.name.split(" ")[0]}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {rows.map((row, index) => (
              <Link
                href={`/members/${row.member.id}`}
                key={row.member.id}
                className="group block rounded-2xl border border-line bg-white/45 p-4 transition hover:-translate-y-0.5 hover:border-azure hover:shadow-sm"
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
                            backgroundColor: colors[index % colors.length],
                          }}
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold">
                        {row.totalPoints.toFixed(2)}
                      </p>
                      <p className="muted text-[11px]">points</p>
                    </div>
                    <ArrowUpRight
                      className="muted shrink-0 transition group-hover:text-azure"
                      size={16}
                    />
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3 text-[11px]">
                  <span className="rounded-full bg-azure/10 px-2.5 py-1 text-azure">
                    <GitPullRequest className="mr-1 inline" size={12} />
                    {row.mergedPrs} merged PRs
                  </span>
                  <span className="rounded-full bg-emerald/10 px-2.5 py-1 text-emerald">
                    <GitCommitHorizontal className="mr-1 inline" size={12} />
                    {row.commits} commits
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                    <MessageSquareText className="mr-1 inline" size={12} />
                    {row.issues} issues
                  </span>
                </div>
              </Link>
            ))}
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
