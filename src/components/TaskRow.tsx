"use client";
import { Clock, Pencil, Trash2 } from "lucide-react";
import type { StudyTask, Subject } from "@/lib/types";
import { cx, formatTime } from "@/lib/utils";
import { btnGhost } from "./ui";

export default function TaskRow({ task, subject, onToggle, onEdit, onDelete, toggling }: {
  task: StudyTask; subject?: Subject; toggling?: boolean;
  onToggle: (task: StudyTask) => void; onEdit: (task: StudyTask) => void; onDelete: (task: StudyTask) => void;
}) {
  return (
    <li className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
      <input
        type="checkbox" checked={task.completed} disabled={toggling}
        onChange={() => onToggle(task)}
        aria-label={task.completed ? `Mark "${task.title}" as not completed` : `Mark "${task.title}" as completed`}
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded accent-indigo-600 disabled:opacity-40"
      />
      <div className="min-w-0 flex-1">
        <p className={cx("text-sm font-medium", task.completed ? "text-slate-400 line-through" : "text-slate-900 dark:text-white")}>{task.title}</p>
        {task.description && <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">{task.description}</p>}
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{formatTime(task.start_time)} – {formatTime(task.end_time)}</span>
          {subject && <span className="rounded-full bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 font-medium text-indigo-700 dark:text-indigo-300">{subject.name}</span>}
          <span className={cx("rounded-full px-2 py-0.5 font-medium", task.completed ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300" : "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300")}>
            {task.completed ? "Completed" : "Pending"}
          </span>
        </p>
      </div>
      <div className="flex shrink-0 gap-0.5">
        <button onClick={() => onEdit(task)} className={btnGhost} aria-label={`Edit "${task.title}"`}><Pencil className="h-4 w-4" /></button>
        <button onClick={() => onDelete(task)} className={cx(btnGhost, "hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-600")} aria-label={`Delete "${task.title}"`}><Trash2 className="h-4 w-4" /></button>
      </div>
    </li>
  );
}
