"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import type { StudyTask, Subject, SubjectInput, TaskInput } from "@/lib/types";
import { todayStr } from "@/lib/utils";
import { FieldError, btnPrimary, inputCls, labelCls } from "./ui";

type Errors = Record<string, string>;

export function SubjectForm({ initial, onSubmit, busy }: {
  initial?: Subject; busy?: boolean;
  onSubmit: (input: SubjectInput) => Promise<void> | void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");

  async function handle(e: FormEvent) {
    e.preventDefault();
    const errs: Errors = {};
    if (!name.trim()) errs.name = "Subject name is required.";
    if (name.trim().length > 80) errs.name = "Keep it under 80 characters.";
    if (description.length > 200) errs.description = "Keep it under 200 characters.";
    setErrors(errs); setFormError("");
    if (Object.keys(errs).length) return;
    try { await onSubmit({ name: name.trim(), description: description.trim() }); }
    catch (err) { setFormError(err instanceof Error ? err.message : "Could not save. Please try again."); }
  }

  return (
    <form onSubmit={handle} noValidate className="space-y-4">
      {formError && <p className="rounded-lg bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-700 dark:text-red-300" role="alert">{formError}</p>}
      <div>
        <label htmlFor="subject-name" className={labelCls}>Subject name *</label>
        <input id="subject-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Mathematics" maxLength={81} autoFocus />
        <FieldError message={errors.name} />
      </div>
      <div>
        <label htmlFor="subject-desc" className={labelCls}>Short description</label>
        <textarea id="subject-desc" className={inputCls} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this subject cover? (optional)" />
        <FieldError message={errors.description} />
      </div>
      <div className="flex justify-end pt-1">
        <button type="submit" disabled={busy} className={btnPrimary}>{busy ? "Saving…" : initial ? "Save changes" : "Add subject"}</button>
      </div>
    </form>
  );
}

export function TaskForm({ subjects, initial, onSubmit, busy }: {
  subjects: Subject[]; initial?: StudyTask; busy?: boolean;
  onSubmit: (input: TaskInput) => Promise<void> | void;
}) {
  const [subjectId, setSubjectId] = useState(initial?.subject_id ?? subjects[0]?.id ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [date, setDate] = useState(initial?.date ?? todayStr());
  const [startTime, setStartTime] = useState(initial?.start_time ?? "09:00");
  const [endTime, setEndTime] = useState(initial?.end_time ?? "10:00");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");

  if (subjects.length === 0) {
    return (
      <div className="text-sm text-slate-600 dark:text-slate-300">
        <p>You need at least one subject before scheduling a study task.</p>
        <Link href="/subjects" className="mt-3 inline-block font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-200">Add a subject first →</Link>
      </div>
    );
  }

  async function handle(e: FormEvent) {
    e.preventDefault();
    const errs: Errors = {};
    if (!subjectId) errs.subject_id = "Select a subject.";
    if (!title.trim()) errs.title = "Task title is required.";
    if (title.trim().length > 120) errs.title = "Keep it under 120 characters.";
    if (description.length > 300) errs.description = "Keep it under 300 characters.";
    if (!date) errs.date = "Pick a study date.";
    if (!startTime) errs.start_time = "Set a start time.";
    if (!endTime) errs.end_time = "Set an end time.";
    if (startTime && endTime && endTime <= startTime) errs.end_time = "End time must be after start time.";
    setErrors(errs); setFormError("");
    if (Object.keys(errs).length) return;
    try {
      await onSubmit({ subject_id: subjectId, title: title.trim(), description: description.trim(), date, start_time: startTime, end_time: endTime });
    } catch (err) { setFormError(err instanceof Error ? err.message : "Could not save. Please try again."); }
  }

  return (
    <form onSubmit={handle} noValidate className="space-y-4">
      {formError && <p className="rounded-lg bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-700 dark:text-red-300" role="alert">{formError}</p>}
      <div>
        <label htmlFor="task-subject" className={labelCls}>Subject *</label>
        <select id="task-subject" className={inputCls} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <FieldError message={errors.subject_id} />
      </div>
      <div>
        <label htmlFor="task-title" className={labelCls}>Task title *</label>
        <input id="task-title" className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Revise quadratic equations" autoFocus />
        <FieldError message={errors.title} />
      </div>
      <div>
        <label htmlFor="task-desc" className={labelCls}>Task description</label>
        <textarea id="task-desc" className={inputCls} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will you study? (optional)" />
        <FieldError message={errors.description} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="task-date" className={labelCls}>Study date *</label>
          <input id="task-date" type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
          <FieldError message={errors.date} />
        </div>
        <div>
          <label htmlFor="task-start" className={labelCls}>Start time *</label>
          <input id="task-start" type="time" className={inputCls} value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          <FieldError message={errors.start_time} />
        </div>
        <div>
          <label htmlFor="task-end" className={labelCls}>End time *</label>
          <input id="task-end" type="time" className={inputCls} value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          <FieldError message={errors.end_time} />
        </div>
      </div>
      <div className="flex justify-end pt-1">
        <button type="submit" disabled={busy} className={btnPrimary}>{busy ? "Saving…" : initial ? "Save changes" : "Add task"}</button>
      </div>
    </form>
  );
}
