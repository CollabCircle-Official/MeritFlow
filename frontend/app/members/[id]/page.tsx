import Link from "next/link";
import { api } from "../../lib/api";

function Distribution({
  title,
  values,
}: {
  title: string;
  values: Record<string, number>;
}) {
  const entries = Object.entries(values || {});
  const max = Math.max(...entries.map(([, value]) => value), 1);
  return (
    <div className="panel p-5">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-4 space-y-3">
        {entries
          .sort((a, b) => b[1] - a[1])
          .map(([label, value]) => (
            <div key={label}>
              <div className="flex justify-between text-xs">
                <span>{label}</span>
                <span className="muted">{value.toFixed(2)} pts</span>
              </div>
              <div className="mt-1 h-1.5 rounded bg-line">
                <div
                  className="h-1.5 rounded bg-emerald"
                  style={{ width: `${Math.max(3, (value / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
function validPeriod(value: string | undefined) {
  return value === "all_time" ||
    value === "current_month" ||
    /^\d{4}-(0[1-9]|1[0-2])$/.test(value || "")
    ? value || "all_time"
    : "all_time";
}
function periodLabel(period: string) {
  if (period === "all_time") return "All time";
  if (period === "current_month") return "This month";
  const [year, month] = period.split("-");
  return `${new Date(Number(year), Number(month) - 1, 1).toLocaleString("en-US", { month: "long" })} ${year}`;
}
export default async function Member({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ period?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const period = validPeriod(query.period);
  const d = await api<any>(
    `/members/${id}?period=${encodeURIComponent(period)}`,
  );
  const timeline = Object.entries(d.timeline || {}) as [string, number][];
  const max = Math.max(...timeline.map((x) => x[1]), 1);
  return (
    <main className="public-shell mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <Link href="/" className="muted text-sm hover:text-ink">
        ← Dashboard
      </Link>
      <p className="muted mt-8 text-sm">
        Member analytics · {periodLabel(period)}
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        {d.member?.name || "Member"}
      </h1>
      <p className="muted mt-2">{d.member?.designation}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="panel p-5">
          <p className="muted text-sm">Period merit points</p>
          <p className="mt-2 text-2xl font-semibold">
            {Number(d.totalPoints || 0).toFixed(2)}
          </p>
        </div>
        <div className="panel p-5">
          <p className="muted text-sm">Active streak</p>
          <p className="mt-2 text-2xl font-semibold">{d.streak || 0} days</p>
        </div>
        <div className="panel p-5">
          <p className="muted text-sm">Projects</p>
          <p className="mt-2 text-2xl font-semibold">
            {d.projects?.length || 0}
          </p>
        </div>
      </div>
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="panel p-5">
          <h2 className="font-semibold">Contribution by project</h2>
          <div className="mt-4 space-y-4">
            {(d.projects || []).map((x: any) => (
              <div key={x.repository.id}>
                <div className="flex justify-between text-sm">
                  <span>{x.repository.name}</span>
                  <span>{x.percentage.toFixed(2)}%</span>
                </div>
                <div className="mt-2 h-2 rounded bg-line">
                  <div
                    className="h-2 rounded bg-azure"
                    style={{ width: `${x.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="panel p-5">
          <h2 className="font-semibold">Activity timeline</h2>
          <div className="mt-5 flex h-40 items-end gap-1">
            {timeline.map(([date, points]) => (
              <div
                key={date}
                title={`${date}: ${points.toFixed(2)} points`}
                className="flex-1 rounded-t bg-emerald/70"
                style={{ height: `${Math.max(5, (points / max) * 100)}%` }}
              />
            ))}
          </div>
          <p className="muted mt-2 text-xs">
            Daily verified merit points in the selected period
          </p>
        </div>
      </section>
      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <Distribution
          title="Work by day of week"
          values={d.activityByDayOfWeek}
        />
        <Distribution
          title="Work by time of day (BDT)"
          values={d.activityByTimeOfDay}
        />
      </section>
      <section className="panel mt-6 p-5">
        <h2 className="font-semibold">Verified work log</h2>
        <div className="mt-4 divide-y divide-line">
          {(d.recent || []).map((x: any) => (
            <div className="flex justify-between gap-4 py-3" key={x.id}>
              <div className="min-w-0">
                <p className="truncate">{x.title}</p>
                <p className="muted text-xs">
                  {x.type} · {x.repository?.name} ·{" "}
                  {new Date(x.occurredAt).toLocaleString()}
                </p>
              </div>
              <span className="whitespace-nowrap text-emerald">
                +{x.totalPoints.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
