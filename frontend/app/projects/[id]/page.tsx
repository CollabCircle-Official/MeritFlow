import Link from "next/link";
import { api } from "../../lib/api";

export default async function Project({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const d = await api<any>(`/projects/${id}/breakdown?period=current_month`);
  const members = d.members || [];
  return (
    <main className="public-shell mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <Link href="/" className="muted text-sm hover:text-ink">
        ← Dashboard
      </Link>
      <p className="muted mt-8 text-sm">Project deep dive</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Repository contribution distribution
      </h1>
      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="panel p-5">
          <p className="muted text-sm">Total verified merit</p>
          <p className="mt-2 text-3xl font-semibold">
            {Number(d.totalPoints || 0).toFixed(2)}
          </p>
          <div
            className="mx-auto mt-6 h-44 w-44 rounded-full"
            style={{
              background: `conic-gradient(#2563EB ${members.reduce((n: number, x: any) => n + x.percentage, 0)}%, #E2E8F0 0)`,
            }}
          />
          <p className="muted mt-4 text-xs">
            Share is calculated from verified activity in the current month.
          </p>
        </div>
        <div className="panel p-5">
          <h2 className="font-semibold">Member shares</h2>
          <div className="mt-4 divide-y divide-line">
            {members.map((x: any) => (
              <div className="py-4" key={x.member.id}>
                <div className="flex justify-between">
                  <p>{x.member.name}</p>
                  <p>{x.percentage.toFixed(2)}%</p>
                </div>
                <div className="mt-2 h-2 rounded bg-line">
                  <div
                    className="h-2 rounded bg-azure"
                    style={{ width: `${x.percentage}%` }}
                  />
                </div>
                <p className="muted mt-1 text-xs">
                  {x.points.toFixed(2)} points
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <section className="panel mt-6 p-5">
        <h2 className="font-semibold">Recent verified activity</h2>
        <div className="mt-4 divide-y divide-line">
          {(d.recent || []).map((x: any) => (
            <div className="flex justify-between gap-4 py-3" key={x.id}>
              <div>
                <p className="truncate">{x.title}</p>
                <p className="muted text-xs">
                  {x.type} · {new Date(x.occurredAt).toLocaleString()}
                </p>
              </div>
              <span className="text-emerald">+{x.totalPoints.toFixed(2)}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
