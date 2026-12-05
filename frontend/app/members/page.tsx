"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, UsersRound } from "lucide-react";

const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
type Member = {
  id: string;
  name: string;
  githubUsername: string;
  designation?: string | null;
  avatarUrl?: string | null;
  isActive: boolean;
};
async function getMembers() {
  const response = await fetch(`${base}/members`, { cache: "no-store" });
  if (!response.ok) throw new Error("Members unavailable");
  return response.json() as Promise<Member[]>;
}
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function Members() {
  const [members, setMembers] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    getMembers()
      .then(setMembers)
      .catch(() => setError("Member directory is currently unavailable."));
  }, []);
  const visible = useMemo(
    () =>
      members.filter((member) =>
        `${member.name} ${member.githubUsername} ${member.designation || ""}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [members, query],
  );
  return (
    <main className="public-shell mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <section className="public-hero overflow-hidden rounded-[1.75rem] text-ink">
        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-azure">
              <UsersRound size={15} /> People behind the work
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Meet the CollabCircle team.
            </h1>
            <p className="muted mt-3 max-w-xl text-sm leading-6">
              Browse active organization members synchronized directly from
              GitHub.
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 shadow-sm">
            <p className="text-2xl font-semibold">{members.length}</p>
            <p className="muted text-xs">active members</p>
          </div>
        </div>
      </section>
      <section className="panel mt-6 overflow-hidden">
        <div className="flex flex-col justify-between gap-4 border-b border-line px-5 py-5 sm:flex-row sm:items-center sm:px-7">
          <div>
            <p className="muted text-xs font-semibold uppercase tracking-[.18em]">
              Organization directory
            </p>
            <h2 className="mt-1 text-2xl font-semibold">Members</h2>
            <p className="muted mt-1 text-sm">
              Names, usernames, avatars, and membership status come from GitHub.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search
              className="muted absolute left-3 top-1/2 -translate-y-1/2"
              size={16}
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search members"
              className="w-full rounded-xl border border-line bg-slate-900/90 py-2.5 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-slate-500 focus:border-azure"
            />
          </div>
        </div>
        {error ? (
          <p className="p-7 text-sm text-red-700">{error}</p>
        ) : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-3">
            {visible.map((member) => (
              <Link
                href={`/members/${member.id}`}
                key={member.id}
                className="rounded-2xl border border-slate-700/90 bg-slate-800/85 p-5 shadow-[0_12px_28px_rgba(0,0,0,.16)] transition hover:-translate-y-0.5 hover:border-azure hover:bg-slate-800 hover:shadow-[0_18px_34px_rgba(0,0,0,.24)]"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="h-14 w-14 shrink-0 rounded-full bg-azure/15 bg-cover bg-center ring-2 ring-slate-500"
                    style={
                      member.avatarUrl
                        ? { backgroundImage: `url(${member.avatarUrl})` }
                        : undefined
                    }
                  >
                    {!member.avatarUrl && (
                      <span className="flex h-full items-center justify-center font-semibold text-azure">
                        {initials(member.name)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{member.name}</p>
                    <p className="mt-1 truncate text-sm text-azure">
                      @{member.githubUsername}
                    </p>
                    <span className="mt-2 inline-flex rounded-full bg-emerald/10 px-2 py-1 text-[11px] font-medium text-emerald">
                      Active member
                    </span>
                  </div>
                </div>
                {member.designation && (
                  <p className="mt-5 border-t border-line pt-4 text-sm">
                    <span className="muted">Designation</span>
                    <br />
                    <span className="mt-1 block font-medium">
                      {member.designation}
                    </span>
                  </p>
                )}
              </Link>
            ))}
            {!visible.length && (
              <p className="muted col-span-full p-5 text-sm">
                No members match your search.
              </p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
