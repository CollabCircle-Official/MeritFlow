import Link from "next/link";
import { api } from "../../lib/api";
import MemberDetailView from "../member-detail-view";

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
  const data = await api<any>(
    `/members/${id}?period=${encodeURIComponent(period)}`,
  );

  return (
    <main className="public-shell mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <Link href="/" className="muted text-sm transition hover:text-ink">
        ← Dashboard
      </Link>
      <MemberDetailView data={data} periodLabel={periodLabel(period)} />
    </main>
  );
}
