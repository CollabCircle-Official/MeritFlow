"use client";

import {
  Check,
  CheckCircle2,
  Edit3,
  Lightbulb,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import AdminSectionTooltip from "./admin-section-tooltips";

type Member = {
  id: string;
  name: string;
  githubUsername: string;
  isActive: boolean;
};
type Repository = { id: string; name: string; isAvailable?: boolean };
type Idea = {
  id: string;
  title: string;
  description: string;
  ideaStatus: string;
  ideaAdoption: string;
  ideaScore: number | null;
  occurredAt: string;
  referenceUrl?: string | null;
  member: Member;
  repository: Repository;
  reviewNote?: string | null;
};
type Props = {
  members: Member[];
  repositories: Repository[];
  ideas: Idea[];
  onCreate: (payload: Record<string, unknown>) => Promise<void>;
  onUpdate: (id: string, payload: Record<string, unknown>) => Promise<void>;
  onReview: (id: string, payload: Record<string, unknown>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};
const adoptionOptions = [
  ["PROPOSED", "Useful suggestion"],
  ["ACCEPTED", "Accepted direction"],
  ["IMPLEMENTED", "Implemented idea"],
  ["OUTCOME", "Measured outcome"],
] as const;
const statusTone: Record<string, string> = {
  APPROVED: "bg-emerald/10 text-emerald",
  PENDING_REVIEW: "bg-amber-50 text-amber-800",
  REJECTED: "bg-red-50 text-red-700",
  VOID: "bg-slate-100 text-slate-600",
  DRAFT: "bg-slate-100 text-slate-600",
};

export default function IdeaContributionCenter({
  members,
  repositories,
  ideas,
  onCreate,
  onUpdate,
  onReview,
  onDelete,
}: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    memberId: "",
    repositoryId: "",
    referenceUrl: "",
    occurredAt: new Date().toISOString().slice(0, 10),
  });
  async function create(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await onCreate({ ...form, referenceUrl: form.referenceUrl || undefined });
      setForm({
        title: "",
        description: "",
        memberId: "",
        repositoryId: "",
        referenceUrl: "",
        occurredAt: new Date().toISOString().slice(0, 10),
      });
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  }
  return (
    <section className="mt-7 space-y-6">
      <div className="panel overflow-hidden">
        <div className="flex flex-col justify-between gap-5 border-b border-line px-5 py-6 sm:flex-row sm:items-center sm:px-7">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-semibold">Idea contributions</h2>
              <AdminSectionTooltip section="ideas" />
            </div>
            <p className="muted mt-2 text-sm">
              Capture, review, score, edit, and permanently remove idea
              contributions with an explicit decision trail.
            </p>
          </div>
          <button
            onClick={() => setFormOpen((value) => !value)}
            className="flex items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus size={16} /> Add idea
          </button>
        </div>
        {formOpen && (
          <form
            onSubmit={create}
            className="grid gap-4 border-b border-azure/20 bg-azure/5 p-5 sm:grid-cols-2 sm:p-7"
          >
            <label className="text-sm font-medium sm:col-span-2">
              Idea title
              <input
                required
                minLength={3}
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-3"
              />
            </label>
            <label className="text-sm font-medium sm:col-span-2">
              Description
              <textarea
                required
                minLength={10}
                value={form.description}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
                className="mt-2 min-h-28 w-full rounded-xl border border-line bg-white px-3 py-3"
              />
            </label>
            <label className="text-sm font-medium">
              Member
              <select
                required
                value={form.memberId}
                onChange={(event) =>
                  setForm({ ...form, memberId: event.target.value })
                }
                className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-3"
              >
                <option value="">Select member</option>
                {members
                  .filter((member) => member.isActive)
                  .map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} (@{member.githubUsername})
                    </option>
                  ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Project
              <select
                required
                value={form.repositoryId}
                onChange={(event) =>
                  setForm({ ...form, repositoryId: event.target.value })
                }
                className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-3"
              >
                <option value="">Select project</option>
                {repositories
                  .filter((repository) => repository.isAvailable !== false)
                  .map((repository) => (
                    <option key={repository.id} value={repository.id}>
                      {repository.name}
                    </option>
                  ))}
              </select>
            </label>
            <label className="text-sm font-medium">
              Contribution date
              <input
                required
                type="date"
                value={form.occurredAt}
                onChange={(event) =>
                  setForm({ ...form, occurredAt: event.target.value })
                }
                className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-3"
              />
            </label>
            <label className="text-sm font-medium">
              Reference URL
              <input
                type="url"
                value={form.referenceUrl}
                onChange={(event) =>
                  setForm({ ...form, referenceUrl: event.target.value })
                }
                className="mt-2 w-full rounded-xl border border-line bg-white px-3 py-3"
              />
            </label>
            <div className="flex gap-2 sm:col-span-2">
              <button
                disabled={saving}
                className="rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white"
              >
                Save for review
              </button>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-xl border border-line px-4 py-3 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        <div className="divide-y divide-line">
          {ideas.length ? (
            ideas.map((idea) => (
              <IdeaRow
                key={idea.id}
                idea={idea}
                members={members}
                repositories={repositories}
                onUpdate={onUpdate}
                onReview={onReview}
                onDelete={onDelete}
              />
            ))
          ) : (
            <p className="muted p-7 text-sm">
              No idea contributions recorded yet.
            </p>
          )}
        </div>
      </div>
      <div className="flex items-start gap-3 rounded-2xl border border-azure/20 bg-azure/5 p-5 text-sm">
        <Lightbulb className="mt-0.5 shrink-0 text-azure" size={18} />
        <p className="muted leading-5">
          Every new idea starts in review. Approved ideas are locked against
          re-approval and score changes. The reviewer must select a lifecycle
          stage and a score from 0 to 5 before confirming.
        </p>
      </div>
    </section>
  );
}

function IdeaRow({
  idea,
  members,
  repositories,
  onUpdate,
  onReview,
  onDelete,
}: {
  idea: Idea;
  members: Member[];
  repositories: Repository[];
  onUpdate: Props["onUpdate"];
  onReview: Props["onReview"];
  onDelete: Props["onDelete"];
}) {
  const [editing, setEditing] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [adoption, setAdoption] = useState(idea.ideaAdoption || "PROPOSED");
  const [score, setScore] = useState(String(idea.ideaScore ?? 1));
  const [status, setStatus] = useState<"APPROVED" | "REJECTED">("APPROVED");
  const [note, setNote] = useState(idea.reviewNote || "");
  const [form, setForm] = useState({
    title: idea.title,
    description: idea.description,
    memberId: idea.member.id,
    repositoryId: idea.repository.id,
    referenceUrl: idea.referenceUrl || "",
    occurredAt: idea.occurredAt.slice(0, 10),
  });
  async function saveEdit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await onUpdate(idea.id, { ...form, referenceUrl: form.referenceUrl || undefined });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }
  async function confirmReview(event: React.FormEvent) {
    event.preventDefault();
    if (
      !window.confirm(
        `Confirm ${status.toLowerCase()} with ${status === "APPROVED" ? score : 0} points?`,
      )
    )
      return;
    setSaving(true);
    try {
      await onReview(idea.id, {
        ideaStatus: status,
        ideaAdoption: adoption,
        ideaScore: status === "APPROVED" ? Number(score) : 0,
        reviewNote: note,
      });
      setReviewing(false);
    } finally {
      setSaving(false);
    }
  }
  async function deletePermanently() {
    if (
      !window.confirm(
        `Permanently delete “${idea.title}”? This cannot be undone.`,
      )
    )
      return;
    setSaving(true);
    try {
      await onDelete(idea.id);
    } finally {
      setSaving(false);
    }
  }
  return (
    <article className="px-5 py-5 sm:px-7">
      <div className="flex flex-col justify-between gap-5 lg:flex-row">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{idea.title}</h3>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusTone[idea.ideaStatus] || statusTone.DRAFT}`}
            >
              {idea.ideaStatus.replace("_", " ")}
            </span>
            {idea.ideaStatus === "APPROVED" && (
              <span className="rounded-full bg-azure/10 px-2.5 py-1 text-[11px] font-semibold text-azure">
                Locked review
              </span>
            )}
          </div>
          <p className="muted mt-2 text-sm leading-6">{idea.description}</p>
          <p className="muted mt-2 text-xs">
            {idea.member.name} · {idea.repository.name} ·{" "}
            {new Date(idea.occurredAt).toLocaleDateString()} ·{" "}
            {idea.ideaScore ?? 0} points · {idea.ideaAdoption}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            onClick={() => setEditing((value) => !value)}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs font-semibold"
          >
            <Edit3 size={14} /> Update
          </button>
          {idea.ideaStatus !== "APPROVED" && idea.ideaStatus !== "VOID" && (
            <button
              onClick={() => setReviewing((value) => !value)}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-xl bg-emerald px-3 py-2 text-xs font-semibold text-white"
            >
              <CheckCircle2 size={14} /> Review
            </button>
          )}
          <button
            onClick={deletePermanently}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>
      {editing && (
        <form
          onSubmit={saveEdit}
          className="mt-5 grid gap-3 rounded-2xl border border-line bg-white/50 p-4 sm:grid-cols-2"
        >
          <label className="text-xs font-semibold sm:col-span-2">
            Title
            <input
              required
              minLength={3}
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
            />
          </label>
          <label className="text-xs font-semibold sm:col-span-2">
            Description
            <textarea
              required
              minLength={10}
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              className="mt-1.5 min-h-24 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
            />
          </label>
          <label className="text-xs font-semibold">
            Member
            <select
              value={form.memberId}
              onChange={(event) =>
                setForm({ ...form, memberId: event.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
            >
              {members
                .filter((member) => member.isActive)
                .map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-xs font-semibold">
            Project
            <select
              value={form.repositoryId}
              onChange={(event) =>
                setForm({ ...form, repositoryId: event.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
            >
              {repositories
                .filter((repository) => repository.isAvailable !== false)
                .map((repository) => (
                  <option key={repository.id} value={repository.id}>
                    {repository.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-xs font-semibold">
            Date
            <input
              type="date"
              value={form.occurredAt}
              onChange={(event) =>
                setForm({ ...form, occurredAt: event.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
            />
          </label>
          <label className="text-xs font-semibold">
            Reference URL
            <input
              type="url"
              value={form.referenceUrl}
              onChange={(event) =>
                setForm({ ...form, referenceUrl: event.target.value })
              }
              className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
            />
          </label>
          <button
            disabled={saving}
            className="w-fit rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-white"
          >
            Save changes
          </button>
        </form>
      )}
      {reviewing && (
        <form
          onSubmit={confirmReview}
          className="mt-5 rounded-2xl border border-azure/25 bg-azure/5 p-4"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-semibold">
              Decision
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as "APPROVED" | "REJECTED")
                }
                className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
              >
                <option value="APPROVED">Approve</option>
                <option value="REJECTED">Reject</option>
              </select>
            </label>
            <label className="text-xs font-semibold">
              Adoption stage
              <select
                value={adoption}
                onChange={(event) => setAdoption(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
              >
                {adoptionOptions.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold">
              Points (0–5)
              <input
                type="number"
                min="0"
                max="5"
                step="0.25"
                value={status === "APPROVED" ? score : 0}
                disabled={status === "REJECTED"}
                onChange={(event) => setScore(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
              />
            </label>
          </div>
          <label className="mt-3 block text-xs font-semibold">
            Review note
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="mt-1.5 min-h-16 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm"
              placeholder="Why was this decision made?"
            />
          </label>
          <div className="mt-3 flex gap-2">
            <button
              disabled={saving}
              className="flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-white"
            >
              <Check size={14} /> Confirm decision
            </button>
            <button
              type="button"
              onClick={() => setReviewing(false)}
              className="rounded-xl border border-line px-4 py-2.5 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      {idea.referenceUrl && (
        <div className="mt-4">
          <a
            href={idea.referenceUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-azure hover:underline"
          >
            Open evidence →
          </a>
        </div>
      )}
    </article>
  );
}
