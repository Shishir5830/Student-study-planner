"use client";
import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { usePlanner } from "@/hooks/usePlanner";
import { createTask, deleteTask, setTaskCompleted, updateTask } from "@/lib/data";
import type { StudyTask } from "@/lib/types";
import { dateLabel } from "@/lib/utils";
import TaskRow from "@/components/TaskRow";
import { TaskForm } from "@/components/forms";
import { ConfirmModal, EmptyState, ErrorBanner, Modal, ProgressBar, Skeleton, btnPrimary, inputCls } from "@/components/ui";
import { cx } from "@/lib/utils";

type Filter = "all" | "pending" | "completed";
const filters: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All tasks" },
  { id: "pending", label: "Pending" },
  { id: "completed", label: "Completed" },
];

export default function SchedulePage() {
  const { subjects, tasks, setTasks, loading, error, reload, subjectById, togglingId, setTogglingId } = usePlanner();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<StudyTask | null>(null);
  const [deleting, setDeleting] = useState<StudyTask | null>(null);
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => (filter === "all" ? true : filter === "completed" ? t.completed : !t.completed))
      .filter((t) => !q || t.title.toLowerCase().includes(q) || (subjectById(t.subject_id)?.name.toLowerCase().includes(q) ?? false))
      .sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`));
  }, [tasks, filter, query, subjectById]);

  const groups = useMemo(() => {
    const map = new Map<string, StudyTask[]>();
    for (const t of filtered) map.set(t.date, [...(map.get(t.date) ?? []), t]);
    return [...map.entries()];
  }, [filtered]);

  const completedCount = tasks.filter((t) => t.completed).length;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  async function handleToggle(task: StudyTask) {
    setTogglingId(task.id);
    try {
      await setTaskCompleted(task.id, !task.completed);
      setTasks((p) => p.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
    } catch (e) { alert(e instanceof Error ? e.message : "Could not update task."); }
    finally { setTogglingId(null); }
  }

  async function handleDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteTask(deleting.id);
      setTasks((p) => p.filter((t) => t.id !== deleting.id));
      setDeleting(null);
    } catch (e) { alert(e instanceof Error ? e.message : "Could not delete task."); }
    finally { setBusy(false); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Study Schedule</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{tasks.length} task{tasks.length === 1 ? "" : "s"} · {completedCount} completed</p>
        </div>
        <button onClick={() => setAdding(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Add study task</button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Overall progress</p>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{progress}%</p>
        </div>
        <ProgressBar value={progress} className="mt-2.5" />
      </div>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1" role="tablist" aria-label="Filter tasks">
          {filters.map((f) => (
            <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
              className={cx("flex-1 rounded-md px-3 py-1.5 text-sm font-medium sm:flex-none", filter === f.id ? "bg-indigo-600 text-white" : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800")}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks or subjects…" aria-label="Search tasks"
            className={cx(inputCls, "pl-9")} />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3" aria-label="Loading">{[0,1,2].map((i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : groups.length === 0 ? (
        <EmptyState
          title={tasks.length === 0 ? "No study tasks yet" : "No tasks match"}
          message={tasks.length === 0 ? "Schedule your first study session by choosing a subject, date and time." : "Try a different filter or search term."}
          action={tasks.length === 0 ? <button onClick={() => setAdding(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Add study task</button> : undefined}
        />
      ) : (
        <div className="space-y-6">
          {groups.map(([date, dayTasks]) => (
            <section key={date} aria-label={dateLabel(date)}>
              <h2 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{dateLabel(date)} <span className="font-normal text-slate-400">· {dayTasks.length} task{dayTasks.length === 1 ? "" : "s"}</span></h2>
              <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {dayTasks.map((t) => (
                    <TaskRow key={t.id} task={t} subject={subjectById(t.subject_id)} toggling={togglingId === t.id}
                      onToggle={handleToggle} onEdit={setEditing} onDelete={setDeleting} />
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
      )}

      <Modal open={adding} title="Add study task" onClose={() => setAdding(false)}>
        <TaskForm subjects={subjects} busy={busy}
          onSubmit={async (input) => { setBusy(true); try { const t = await createTask(input); setTasks((p) => [...p, t]); setAdding(false); } finally { setBusy(false); } }} />
      </Modal>
      <Modal open={!!editing} title="Edit study task" onClose={() => setEditing(null)}>
        {editing && <TaskForm subjects={subjects} initial={editing} busy={busy}
          onSubmit={async (input) => { setBusy(true); try { const t = await updateTask(editing.id, input); setTasks((p) => p.map((x) => (x.id === t.id ? t : x))); setEditing(null); } finally { setBusy(false); } }} />}
      </Modal>
      <ConfirmModal open={!!deleting} title="Delete this task?" busy={busy}
        message={deleting ? `"${deleting.title}" will be permanently removed from your schedule.` : ""}
        confirmLabel="Delete task" onCancel={() => setDeleting(null)} onConfirm={handleDelete} />
    </div>
  );
}
