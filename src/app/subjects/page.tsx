"use client";
import { useState } from "react";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { usePlanner } from "@/hooks/usePlanner";
import { createSubject, deleteSubject, updateSubject } from "@/lib/data";
import type { Subject } from "@/lib/types";
import { SubjectForm } from "@/components/forms";
import { ConfirmModal, EmptyState, ErrorBanner, Modal, Skeleton, btnGhost, btnPrimary } from "@/components/ui";
import { cx } from "@/lib/utils";

export default function SubjectsPage() {
  const { subjects, setSubjects, tasks, loading, error, reload } = usePlanner();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  const [busy, setBusy] = useState(false);

  const taskCount = (id: string) => tasks.filter((t) => t.subject_id === id).length;
  const doneCount = (id: string) => tasks.filter((t) => t.subject_id === id && t.completed).length;

  async function handleDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteSubject(deleting.id);
      setSubjects((p) => p.filter((s) => s.id !== deleting.id));
      setDeleting(null);
    } catch (e) { alert(e instanceof Error ? e.message : "Could not delete subject."); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Subjects</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{subjects.length} {subjects.length === 1 ? "subject" : "subjects"} you&apos;re studying.</p>
        </div>
        <button onClick={() => setAdding(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Add subject</button>
      </div>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading">
          {[0,1,2].map((i) => <Skeleton key={i} className="h-40" />)}
        </div>
      ) : subjects.length === 0 ? (
        <EmptyState title="No subjects yet" message="Add your first subject — for example Mathematics or History — then schedule study tasks for it."
          action={<button onClick={() => setAdding(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Add subject</button>} />
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <li key={s.id} className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600"><BookOpen className="h-5 w-5" /></span>
                <div className="flex gap-0.5">
                  <button onClick={() => setEditing(s)} className={btnGhost} aria-label={`Edit ${s.name}`}><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => setDeleting(s)} className={cx(btnGhost, "hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-600")} aria-label={`Delete ${s.name}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <h2 className="mt-3 font-semibold text-slate-900 dark:text-white">{s.name}</h2>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{s.description || "No description yet."}</p>
              <p className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs text-slate-500 dark:text-slate-400">
                {taskCount(s.id)} task{taskCount(s.id) === 1 ? "" : "s"} · {doneCount(s.id)} completed
              </p>
            </li>
          ))}
        </ul>
      )}

      <Modal open={adding} title="Add subject" onClose={() => setAdding(false)}>
        <SubjectForm busy={busy} onSubmit={async (input) => { setBusy(true); try { const s = await createSubject(input); setSubjects((p) => [...p, s]); setAdding(false); } finally { setBusy(false); } }} />
      </Modal>
      <Modal open={!!editing} title="Edit subject" onClose={() => setEditing(null)}>
        {editing && <SubjectForm initial={editing} busy={busy} onSubmit={async (input) => { setBusy(true); try { const s = await updateSubject(editing.id, input); setSubjects((p) => p.map((x) => (x.id === s.id ? s : x))); setEditing(null); } finally { setBusy(false); } }} />}
      </Modal>
      <ConfirmModal open={!!deleting} title="Delete this subject?" busy={busy}
        message={deleting ? `"${deleting.name}" and its ${taskCount(deleting.id)} study task${taskCount(deleting.id) === 1 ? "" : "s"} will be permanently deleted.` : ""}
        confirmLabel="Delete subject" onCancel={() => setDeleting(null)} onConfirm={handleDelete} />
    </div>
  );
}
