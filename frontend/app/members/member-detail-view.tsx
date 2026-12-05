"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  FolderKanban,
  ListChecks,
} from "lucide-react";
import { useState } from "react";

type ViewKey = "overview" | "projects" | "patterns" | "work";
const views: { key: ViewKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "projects", label: "Project impact" },
  { key: "patterns", label: "Activity patterns" },
  { key: "work", label: "Verified work" },
];

export default function MemberDetailView({
  data,
  periodLabel,
}: {
  data: any;
  periodLabel: string;
}) {
  const [viewIndex, setViewIndex] = useState(0);
  const [projectPage, setProjectPage] = useState(0);
  const [workPage, setWorkPage] = useState(0);
  const view = views[viewIndex];
  const projects = data.projects || [];
  const work = data.recent || [];
  const projectPageSize = 5;
  const workPageSize = 8;
  const projectPages = Math.max(
    1,
    Math.ceil(projects.length / projectPageSize),
  );
  const workPages = Math.max(1, Math.ceil(work.length / workPageSize));
  const visibleProjects = projects.slice(
    projectPage * projectPageSize,
    (projectPage + 1) * projectPageSize,
  );
  const visibleWork = work.slice(
    workPage * workPageSize,
    (workPage + 1) * workPageSize,
  );
  const setView = (next: number) =>
    setViewIndex(Math.max(0, Math.min(views.length - 1, next)));

  return (
    <div className="mt-8">
      <div className="flex flex-col justify-between gap-4 border-b border-line pb-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <MemberAvatar member={data.member} />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight sm:text-3xl">
              {data.member?.name || "Member"}
            </h1>
            <p className="muted truncate text-sm">
              {data.member?.designation ||
                `@${data.member?.githubUsername || "GitHub member"}`}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-line bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300">
          {periodLabel}
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 gap-1 overflow-x-auto rounded-xl border border-line bg-slate-900/70 p-1">
          {views.map((item, index) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setView(index)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${index === viewIndex ? "bg-azure text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-100"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setView(viewIndex - 1)}
            disabled={viewIndex === 0}
            aria-label="Previous analytics view"
            className="rounded-lg border border-line p-2 text-slate-300 transition hover:border-azure hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowLeft size={15} />
          </button>
          <span className="hidden text-xs text-slate-500 sm:inline">
            {viewIndex + 1} / {views.length}
          </span>
          <button
            type="button"
            onClick={() => setView(viewIndex + 1)}
            disabled={viewIndex === views.length - 1}
            aria-label="Next analytics view"
            className="rounded-lg border border-line p-2 text-slate-300 transition hover:border-azure hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      <div className="mt-5 min-h-[24rem]">
        {view.key === "overview" && <Overview data={data} />}
        {view.key === "projects" && (
          <ProjectImpact
            projects={visibleProjects}
            page={projectPage}
            pages={projectPages}
            onPrevious={() =>
              setProjectPage((current) => Math.max(0, current - 1))
            }
            onNext={() =>
              setProjectPage((current) =>
                Math.min(projectPages - 1, current + 1),
              )
            }
          />
        )}
        {view.key === "patterns" && <Patterns data={data} />}
        {view.key === "work" && (
          <WorkLog
            rows={visibleWork}
            page={workPage}
            pages={workPages}
            onPrevious={() =>
              setWorkPage((current) => Math.max(0, current - 1))
            }
            onNext={() =>
              setWorkPage((current) => Math.min(workPages - 1, current + 1))
            }
          />
        )}
      </div>
    </div>
  );
}

function Overview({ data }: { data: any }) {
  const timeline = Object.entries(data.timeline || {}) as [string, number][];
  const max = Math.max(...timeline.map(([, points]) => Number(points)), 1);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Period merit points"
          value={Number(data.totalPoints || 0).toFixed(2)}
        />
        <Stat label="Active streak" value={`${data.streak || 0} days`} />
        <Stat label="Projects" value={String(data.projects?.length || 0)} />
      </div>
      <section className="panel p-5 sm:p-7">
        <div className="flex items-center gap-3">
          <Clock3 className="text-azure" size={18} />
          <h2 className="text-lg font-semibold">Activity timeline</h2>
        </div>
        <div className="mt-6 flex h-48 items-end gap-1.5 border-b border-line pb-0 sm:gap-2">
          {timeline.map(([date, points]) => (
            <div
              key={date}
              title={`${date}: ${Number(points).toFixed(2)} points`}
              className="group relative flex-1 rounded-t bg-emerald transition hover:bg-azure"
              style={{
                height: `${Math.max(4, (Number(points) / max) * 100)}%`,
              }}
            />
          ))}
        </div>
        <p className="muted mt-3 text-xs">
          Daily verified merit points in the selected period.
        </p>
      </section>
    </div>
  );
}

function ProjectImpact({
  projects,
  page,
  pages,
  onPrevious,
  onNext,
}: {
  projects: any[];
  page: number;
  pages: number;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <section className="panel overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <FolderKanban className="text-azure" size={18} />
          <h2 className="text-lg font-semibold">Contribution by project</h2>
        </div>
        <Pager
          page={page}
          pages={pages}
          onPrevious={onPrevious}
          onNext={onNext}
          label="projects"
        />
      </div>
      <div className="divide-y divide-line px-5 sm:px-7">
        {projects.length ? (
          projects.map((item) => (
            <div className="py-5" key={item.repository.id}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate font-medium">
                  {item.repository.name}
                </span>
                <span className="font-semibold text-emerald">
                  {Number(item.percentage || 0).toFixed(1)}%
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-line">
                <div
                  className="h-2 rounded-full bg-azure"
                  style={{
                    width: `${Math.min(100, Number(item.percentage || 0))}%`,
                  }}
                />
              </div>
              <p className="muted mt-2 text-xs">
                {Number(item.points || 0).toFixed(2)} verified merit points
              </p>
            </div>
          ))
        ) : (
          <p className="muted py-10 text-sm">
            No project contribution available.
          </p>
        )}
      </div>
    </section>
  );
}

function Patterns({ data }: { data: any }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Distribution
        title="Work by day of week"
        values={data.activityByDayOfWeek}
      />
      <Distribution
        title="Work by time of day (BDT)"
        values={data.activityByTimeOfDay}
      />
    </div>
  );
}

function WorkLog({
  rows,
  page,
  pages,
  onPrevious,
  onNext,
}: {
  rows: any[];
  page: number;
  pages: number;
  onPrevious: () => void;
  onNext: () => void;
}) {
  return (
    <section className="panel overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <ListChecks className="text-azure" size={18} />
          <h2 className="text-lg font-semibold">Verified work log</h2>
        </div>
        <Pager
          page={page}
          pages={pages}
          onPrevious={onPrevious}
          onNext={onNext}
          label="records"
        />
      </div>
      <div className="divide-y divide-line px-5 sm:px-7">
        {rows.length ? (
          rows.map((item) => (
            <div className="flex justify-between gap-4 py-4" key={item.id}>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="muted mt-1 truncate text-xs">
                  {item.type} · {item.repository?.name} ·{" "}
                  {new Date(item.occurredAt).toLocaleString()}
                </p>
              </div>
              <span className="whitespace-nowrap text-sm font-semibold text-emerald">
                +{Number(item.totalPoints || 0).toFixed(2)}
              </span>
            </div>
          ))
        ) : (
          <p className="muted py-10 text-sm">
            No verified work recorded for this period.
          </p>
        )}
      </div>
    </section>
  );
}

function Distribution({
  title,
  values,
}: {
  title: string;
  values: Record<string, number>;
}) {
  const entries = Object.entries(values || {}).sort((a, b) => b[1] - a[1]);
  const max = Math.max(...entries.map(([, value]) => value), 1);
  return (
    <section className="panel p-5 sm:p-7">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-5 space-y-4">
        {entries.map(([label, value]) => (
          <div key={label}>
            <div className="flex justify-between text-xs">
              <span>{label}</span>
              <span className="muted">{value.toFixed(2)} pts</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-line">
              <div
                className="h-2 rounded-full bg-emerald"
                style={{ width: `${Math.max(3, (value / max) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Pager({
  page,
  pages,
  onPrevious,
  onNext,
  label,
}: {
  page: number;
  pages: number;
  onPrevious: () => void;
  onNext: () => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={onPrevious}
        disabled={page === 0}
        aria-label={`Previous ${label}`}
        className="rounded-lg border border-line p-1.5 text-slate-300 hover:border-azure disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ArrowLeft size={13} />
      </button>
      <span className="min-w-10 text-center text-[11px] text-slate-400">
        {page + 1}/{pages}
      </span>
      <button
        type="button"
        onClick={onNext}
        disabled={page === pages - 1}
        aria-label={`Next ${label}`}
        className="rounded-lg border border-line p-1.5 text-slate-300 hover:border-azure disabled:cursor-not-allowed disabled:opacity-35"
      >
        <ArrowRight size={13} />
      </button>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel p-5">
      <p className="muted text-xs">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-100">{value}</p>
    </div>
  );
}

function MemberAvatar({
  member,
}: {
  member?: { name?: string | null; avatarUrl?: string | null } | null;
}) {
  const name = member?.name || "Member";
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div
      aria-label={`${name} avatar`}
      role="img"
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-azure/15 bg-cover bg-center text-sm font-semibold text-azure ring-2 ring-slate-900"
      style={
        member?.avatarUrl
          ? { backgroundImage: `url(${member.avatarUrl})` }
          : undefined
      }
    >
      {!member?.avatarUrl && initials}
    </div>
  );
}
