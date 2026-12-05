"use client";

import { useEffect, useState } from "react";
import {
  GitCommitHorizontal,
  GitPullRequest,
  Medal,
  UsersRound,
} from "lucide-react";
import ActivityTrendPanel from "./activity-trend-panel";
import LeaderboardSection from "./leaderboard-section";
import MemberContributionPanel from "./member-contribution-panel";
import ProjectContributionPanel from "./project-contribution-panel";
import PublicSectionTooltip from "./public-section-tooltips";

const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
type Period = "current_month" | "all_time" | `${number}-${string}`;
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
  streak: number;
};
type OrganizationMember = {
  id: string;
  name: string;
  githubUsername?: string;
  designation?: string | null;
  avatarUrl?: string | null;
};
type Overview = {
  totalPoints: number;
  activeContributors: number;
  trackedRepositories: number;
  mergedPrs: number;
  commits: number;
};
type Project = {
  id: string;
  name: string;
  totalPoints: number;
  recordCount?: number;
  totalCommits?: number;
  verifiedCommits?: number;
  unverifiedCommits?: number;
};
async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${base}${path}`, { cache: "no-store" });
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
}
const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const currentDhaka = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dhaka",
  year: "numeric",
  month: "2-digit",
}).format(new Date());
const currentYear = Number(currentDhaka.slice(0, 4));
const currentMonth = Number(currentDhaka.slice(5, 7));
const years = Array.from(
  { length: currentYear - 2025 + 1 },
  (_, index) => currentYear - index,
);
const labelFor = (period: Period) =>
  period === "all_time"
    ? "All time"
    : period === "current_month"
      ? "This month"
      : `${months[Number(period.slice(5, 7)) - 1]} ${period.slice(0, 4)}`;
const palette = [
  "#2563EB",
  "#16A34A",
  "#DC2626",
  "#EAB308",
  "#0F172A",
  "#64748B",
];

export default function Home() {
  const [period, setPeriod] = useState<Period>("all_time");
  const [year, setYear] = useState<number | "">("");
  const [month, setMonth] = useState<number | "">("");
  const [overview, setOverview] = useState<Overview>({
    totalPoints: 0,
    activeContributors: 0,
    trackedRepositories: 0,
    mergedPrs: 0,
    commits: 0,
  });
  const [rows, setRows] = useState<Row[]>([]);
  const [memberRows, setMemberRows] = useState<Row[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [allTimeProjects, setAllTimeProjects] = useState<Project[]>([]);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      get<Overview>(`/dashboard/overview?period=${period}`),
      get<Row[]>(`/leaderboard?period=${period}`),
      get<OrganizationMember[]>("/members"),
      get<Project[]>(`/projects?period=${period}`),
      get<Project[]>("/projects?period=all_time"),
      get<any[]>(`/analytics/timeline?period=${period}`),
    ])
      .then(([o, r, members, p, all, t]) => {
        if (!cancelled) {
          setOverview(o);
          setRows(r);
          const contributionByMember = new Map(
            r.map((row) => [row.member.id, row]),
          );
          const orderedMembers = [...members].sort((a, b) => {
            const aRow = contributionByMember.get(a.id);
            const bRow = contributionByMember.get(b.id);
            return (
              (bRow?.totalPoints || 0) - (aRow?.totalPoints || 0) ||
              a.name.localeCompare(b.name)
            );
          });
          setMemberRows(
            orderedMembers.map(
              (member, index) =>
                contributionByMember.get(member.id) || {
                  rank: index + 1,
                  rankLabel: "N/A",
                  member,
                  totalPoints: 0,
                  percentage: 0,
                  mergedPrs: 0,
                  merges: 0,
                  reviews: 0,
                  comments: 0,
                  commits: 0,
                  issues: 0,
                  streak: 0,
                },
            ),
          );
          setProjects(p);
          setAllTimeProjects(all);
          setTimeline(t);
          setError("");
        }
      })
      .catch(() => {
        if (!cancelled)
          setError("Dashboard data is unavailable. Check the API connection.");
      });
    return () => {
      cancelled = true;
    };
  }, [period]);
  const selectMonth = (nextYear: number, nextMonth: number) => {
    const nextPeriod = `${nextYear}-${String(nextMonth).padStart(2, "0")}`;
    window.history.replaceState(null, "", `/?period=${nextPeriod}`);
    setYear(nextYear);
    setMonth(nextMonth);
    setPeriod(nextPeriod as Period);
  };
  const selectQuickPeriod = (nextPeriod: Period) => {
    window.history.replaceState(
      null,
      "",
      nextPeriod === "all_time" ? "/" : `/?period=${nextPeriod}`,
    );
    setYear("");
    setMonth("");
    setPeriod(nextPeriod);
  };
  const projectSegments = projects.map((project) => ({
    id: project.id,
    label: project.name,
    value: Number(project.totalPoints || 0),
    records: project.recordCount || 0,
    totalCommits: project.totalCommits || 0,
    verifiedCommits: project.verifiedCommits || 0,
    unverifiedCommits: project.unverifiedCommits || 0,
    allTime: Number(
      allTimeProjects.find((item) => item.id === project.id)?.totalPoints || 0,
    ),
  }));
  const selectedPeriodLabel = labelFor(period);
  return (
    <main className="public-shell mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <section className="public-hero overflow-hidden rounded-[1.75rem] text-ink">
        <div className="relative flex flex-col justify-between gap-7 p-5 sm:p-8 lg:flex-row lg:items-end lg:p-10">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="min-w-0 max-w-2xl text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
                CollabCircle&apos;s Contribution Tracking System
              </h1>
              <PublicSectionTooltip section="overview" />
            </div>
          </div>
          <div className="period-switcher flex w-full flex-wrap items-center gap-1.5 rounded-2xl p-1.5 sm:w-auto sm:gap-2 sm:p-2 lg:max-w-[52%] lg:justify-end">
            <button
              onClick={() => selectQuickPeriod("all_time")}
              className={`period-option rounded-xl px-3 py-2 text-xs font-semibold sm:text-sm ${period === "all_time" ? "active" : ""}`}
            >
              All time
            </button>
            <button
              onClick={() => selectQuickPeriod("current_month")}
              className={`period-option rounded-xl px-3 py-2 text-xs font-semibold sm:text-sm ${period === "current_month" ? "active" : ""}`}
            >
              This month
            </button>
            <div className="mx-1 hidden h-6 w-px bg-slate-300 sm:block" />
            <label className="sr-only" htmlFor="report-year">
              Select Year
            </label>
            <select
              id="report-year"
              value={year}
              onChange={(event) => {
                const nextYear = Number(event.target.value);
                setYear(nextYear);
                setMonth("");
              }}
              className="period-select rounded-xl border-0 px-2 py-2 text-xs font-semibold outline-none sm:text-sm"
            >
              <option className="text-ink" value="">
                Select Year
              </option>
              {years.map((value) => (
                <option className="text-ink" key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="report-month">
              Select Month
            </label>
            <select
              id="report-month"
              value={month}
              disabled={year === ""}
              onChange={(event) => {
                if (year !== "") selectMonth(year, Number(event.target.value));
              }}
              className="period-select rounded-xl border-0 px-2 py-2 text-xs font-semibold outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <option className="text-ink" value="">
                Select Month
              </option>
              {months.map((value, index) => (
                <option
                  className="text-ink"
                  disabled={year === currentYear && index + 1 > currentMonth}
                  key={value}
                  value={index + 1}
                >
                  {value}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          icon={<Medal size={17} />}
          label="Total merit score"
          value={overview.totalPoints.toFixed(2)}
          accent="text-azure"
        />
        <Kpi
          icon={<UsersRound size={17} />}
          label="Active contributors"
          value={String(overview.activeContributors)}
          accent="text-emerald"
        />
        <Kpi
          icon={<GitPullRequest size={17} />}
          label="PRs and commits"
          value={`${overview.mergedPrs} / ${overview.commits}`}
          accent="text-azure"
        />
        <Kpi
          icon={<GitCommitHorizontal size={17} />}
          label="Tracked projects"
          value={String(overview.trackedRepositories)}
          accent="text-emerald"
        />
      </section>
      <section className="mt-6">
        <LeaderboardSection rows={rows} />
      </section>
      <section className="mt-6 space-y-6">
        <MemberContributionPanel
          title={`Contribution by member · ${selectedPeriodLabel}`}
          description=""
          rows={memberRows}
          empty="No contributor data for this period."
          colors={palette}
        />
        <ProjectContributionPanel
          title={`Contribution by project · ${selectedPeriodLabel}`}
          description=""
          segments={projectSegments}
          empty="No tracked project data for this period."
        />
      </section>
      <section className="mt-6">
        <ActivityTrendPanel
          timeline={timeline}
          periodLabel={selectedPeriodLabel}
          isAllTime={period === "all_time"}
        />
      </section>
    </main>
  );
}

function Kpi({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: string;
}) {
  const detail =
    label === "Total merit score"
      ? "Verified contribution points"
      : label === "Active contributors"
        ? "Members with recorded activity"
        : label === "PRs and commits"
          ? "Merged PRs / direct commits"
          : "Repositories currently tracked";
  const section =
    label === "Total merit score"
      ? "meritScore"
      : label === "Active contributors"
        ? "contributors"
        : label === "PRs and commits"
          ? "activity"
          : "projects";
  return (
    <article className="panel relative overflow-visible p-5 transition-shadow hover:shadow-[0_16px_35px_rgba(40,32,24,.1)]">
      <div
        className={`absolute inset-x-0 top-0 h-1 rounded-t-[inherit] ${accent.replace("text-", "bg-")}`}
      />
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="muted text-[11px] font-semibold uppercase tracking-[.14em]">
              {label}
            </p>
            <PublicSectionTooltip
              section={
                section as
                  "meritScore" | "contributors" | "activity" | "projects"
              }
            />
          </div>
          <p className="mt-3 text-3xl font-semibold tracking-[-.03em] text-ink">
            {value}
          </p>
          <p className="muted mt-2 text-xs">{detail}</p>
        </div>
        <div
          className={`rounded-2xl bg-slate-800 p-3 shadow-sm ring-1 ring-white/10 ${accent}`}
        >
          {icon}
        </div>
      </div>
    </article>
  );
}
