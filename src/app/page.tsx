"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, CalendarClock, CheckCircle2, ListChecks, Plus, Target } from "lucide-react";
import { usePlanner } from "@/hooks/usePlanner";
import { createTask, deleteTask, setTaskCompleted, updateTask } from "@/lib/data";
import type { StudyTask } from "@/lib/types";
import { todayStr, formatDate } from "@/lib/utils";
import TaskRow from "@/components/TaskRow";
import { TaskForm } from "@/components/forms";
import { ConfirmModal, EmptyState, ErrorBanner, Modal, ProgressBar, Skeleton, btnPrimary } from "@/components/ui";

function StatCard({ icon: Icon, label, value, sub }: { icon: typeof BookOpen; label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600"><Icon className="h-5 w-5" /></span>
      </div>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const { subjects, tasks, setTasks, loading, error, reload, subjectById, togglingId, setTogglingId } = usePlanner();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<StudyTask | null>(null);
  const [deleting, setDeleting] = useState<StudyTask | null>(null);
  const [busy, setBusy] = useState(false);

  const today = todayStr();
  const completed = tasks.filter((t) => t.completed).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const todaysTasks = useMemo(
    () => tasks.filter((t) => t.date === today).sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [tasks, today]
  );
  const upcoming = useMemo(
    () => tasks.filter((t) => t.date > today && !t.completed).sort((a, b) => `${a.date}${a.start_time}`.localeCompare(`${b.date}${b.start_time}`)).slice(0, 5),
    [tasks, today]
  );

  async function handleToggle(task: StudyTask) {
    setTogglingId(task.id);
    try {
      await setTaskCompleted(task.id, !task.completed);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, completed: !t.completed } : t)));
    } catch (e) {
      alert(e instanceof Error ? e.message : "Could not update task.");
    } finally { setTogglingId(null); }
  }

  async function handleDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteTask(deleting.id);
      setTasks((prev) => prev.filter((t) => t.id !== deleting.id));
      setDeleting(null);
    } catch (e) { alert(e instanceof Error ? e.message : "Could not delete task."); }
    finally { setBusy(false); }
  }

  const listProps = { onToggle: handleToggle, onEdit: setEditing, onDelete: setDeleting };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{formatDate(today)} · Here&apos;s your study plan at a glance.</p>
        </div>
        <button onClick={() => setAdding(true)} className={btnPrimary}><Plus className="h-4 w-4" /> Add study task</button>
      </div>

      {error && <ErrorBanner message={error} onRetry={reload} />}

      {loading ? (
        <div className="space-y-6" aria-label="Loading">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0,1,2,3].map((i) => <Skeleton key={i} className="h-32" />)}</div>
          <Skeleton className="h-48" />
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Summary">
            <StatCard icon={BookOpen} label="Total subjects" value={String(subjects.length)} sub={subjects.length ? subjects.slice(0, 3).map((s) => s.name).join(", ") : "Add your first subject"} />
            <StatCard icon={ListChecks} label="Total study tasks" value={String(tasks.length)} sub={`${tasks.filter((t) => !t.completed).length} still pending`} />
            <StatCard icon={CheckCircle2} label="Completed tasks" value={String(completed)} sub={tasks.length ? `${progress}% of all tasks` : "Complete a task to see progress"} />
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Overall progress</p>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600"><Target className="h-5 w-5" /></span>
              </div>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{progress}%</p>
              <ProgressBar value={progress} className="mt-3" />
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm lg:col-span-3" aria-label="Today's schedule">
              <header className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 py-4">
                <h2 className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><CalendarClock className="h-5 w-5 text-indigo-600" /> Today&apos;s study schedule</h2>
                <Link href="/schedule" className="text-sm font-medium text-indigo-600 hover:text-indigo-800 dark:text-indigo-200">View all</Link>
              </header>
              {todaysTasks.length ? (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {todaysTasks.map((t) => <TaskRow key={t.id} task={t} subject={subjectById(t.subject_id)} toggling={togglingId === t.id} {...listProps} />)}
                </ul>
              ) : (
                <p className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Nothing planned for today yet.{" "}
                  <button onClick={() => setAdding(true)} className="font-semibold text-indigo-600 hover:underline">Schedule a task</button>
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm lg:col-span-2" aria-label="Upcoming tasks">
              <header className="border-b border-slate-100 dark:border-slate-800 px-5 py-4">
                <h2 className="font-semibold text-slate-900 dark:text-white">Upcoming tasks</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Your next pending sessions</p>
              </header>
              {upcoming.length ? (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {upcoming.map((t) => <TaskRow key={t.id} task={t} subject={subjectById(t.subject_id)} toggling={togglingId === t.id} {...listProps} />)}
                </ul>
              ) : (
                <p className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">No upcoming tasks. Enjoy the break — or plan ahead.</p>
              )}
            </section>
          </div>

          {subjects.length === 0 && (
            <EmptyState title="Start with your subjects" message="Add the subjects you're studying, then schedule tasks for each one." action={<Link href="/subjects" className={btnPrimary}>Add a subject</Link>} />
          )}
        </>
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
