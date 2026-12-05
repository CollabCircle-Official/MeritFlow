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
  streak: number;
};
type Props = {
  rows: Row[];
  sortBy?: "rank" | "points" | "share" | "prs" | "commits";
  setSortBy?: (sort: "rank" | "points" | "share" | "prs" | "commits") => void;
  period?: string;
};

export default function LeaderboardSection({
  rows,
  period = "all_time",
}: Props) {
  const activePeriod =
    period === "all_time" && typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("period") || period
      : period;
  const rankedRows = rows.slice(0, 5);
  return (
    <section className="panel overflow-hidden">
      <div className="border-b border-line px-5 py-5 sm:px-7">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-semibold">Leaderboard</h2>
            <PublicSectionTooltip section="leaderboard" />
          </div>
          <span className="muted text-xs">Ranked by verified merit</span>
        </div>
      </div>
      {rankedRows.length ? (
        <div className="divide-y divide-line">
          {rankedRows.map((row) => (
            <Link
              href={`/members/${row.member.id}?period=${encodeURIComponent(activePeriod)}`}
              className="group flex flex-col gap-5 px-5 py-5 transition hover:bg-azure/5 sm:px-7 lg:flex-row lg:items-center"
              key={row.member.id}
            >
              <div className="flex min-w-0 items-center gap-4 lg:w-[31%]">
                <span className="w-10 shrink-0 text-xl font-semibold text-azure">
                  {row.rankLabel}
                </span>
                <Avatar member={row.member} />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{row.member.name}</p>
                  <p className="muted truncate text-xs">
                    {row.member.designation ||
                      `@${row.member.githubUsername || "GitHub member"}`}
                  </p>
                  <p className="muted mt-1 truncate text-[11px]">
                    @{row.member.githubUsername || "username unavailable"}
                  </p>
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3 text-xs">
                  <span className="muted">Contribution share</span>
                  <span className="font-semibold">
                    {row.percentage.toFixed(2)}%
                  </span>
                </div>
                <div className="mt-2 h-2.5 rounded-full bg-line">
                  <div
                    className="h-2.5 rounded-full bg-azure transition-all"
                    style={{ width: `${Math.min(100, row.percentage)}%` }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-azure/10 px-2 py-1 font-medium text-azure">
                    {row.totalPoints.toFixed(2)} merit points
                  </span>
                  <span className="muted">
                    {row.mergedPrs +
                      row.merges +
                      row.reviews +
                      row.comments +
                      row.commits +
                      row.issues}{" "}
                    activities · {row.reviews} reviews · {row.comments} comments
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs sm:grid-cols-4 lg:w-[30%]">
                <Metric
                  icon={<GitPullRequest size={14} />}
                  label="PRs"
                  value={row.mergedPrs}
                  tone="text-azure"
                />
                <Metric
                  icon={<GitCommitHorizontal size={14} />}
                  label="Commits"
                  value={row.commits}
                  tone="text-emerald"
                />
                <Metric
                  icon={<MessageSquareText size={14} />}
                  label="Issues"
                  value={row.issues}
                  tone="text-slate-500"
                />
                <Metric
                  label="Points"
                  value={row.totalPoints.toFixed(2)}
                  tone="text-ink"
                />
              </div>
              <ArrowUpRight
                className="muted hidden shrink-0 transition group-hover:text-azure lg:block"
                size={17}
              />
            </Link>
          ))}
          {rankedRows.length < 5 && (
            <div className="flex flex-col gap-5 px-5 py-5 sm:px-7 lg:flex-row lg:items-center">
              <div className="flex min-w-0 items-center gap-4 lg:w-[31%]">
                <span className="w-10 shrink-0 text-xl font-semibold text-slate-400">
                  5th
                </span>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-dashed border-slate-300 text-xs font-semibold text-slate-400">
                  N/A
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-500">N/A</p>
                  <p className="muted text-xs">
                    No additional ranked contributor
                  </p>
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3 text-xs">
                  <span className="muted">Contribution share</span>
                  <span className="muted font-semibold">N/A</span>
                </div>
                <div className="mt-2 h-2.5 rounded-full bg-line" />
                <p className="muted mt-2 text-[11px]">
                  A fifth verified contributor will appear here when available.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs sm:grid-cols-4 lg:w-[30%]">
                <Metric label="PRs" value="N/A" tone="text-slate-400" />
                <Metric label="Commits" value="N/A" tone="text-slate-400" />
                <Metric label="Issues" value="N/A" tone="text-slate-400" />
                <Metric label="Points" value="N/A" tone="text-slate-400" />
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="muted p-8 text-center">
          No verified contributions in this period.
        </p>
      )}
    </section>
  );
}

function Metric({
  icon,
  label,
  value,
  tone,
}: {
  icon?: React.ReactNode;
  label: string;
  value: number | string;
  tone: string;
}) {
  return (
    <div className="rounded-xl border border-slate-700/80 bg-slate-800/75 px-2 py-2">
      <span className={`flex justify-center gap-1 ${tone}`}>{icon}</span>
      <p className="mt-1 font-semibold">{value}</p>
      <p className="muted text-[10px]">{label}</p>
    </div>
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
      className="h-10 w-10 shrink-0 rounded-full bg-azure/15 bg-cover bg-center"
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
