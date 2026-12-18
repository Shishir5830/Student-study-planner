import type { StudyTask, Subject, SubjectInput, TaskInput } from "./types";
import { offsetDate, uid } from "./utils";

/**
 * Data layer — browser localStorage with seed data.
 * No database needed: all CRUD works locally and persists in the browser.
 * Keeping the same async API makes it easy to swap in a real backend later.
 */
const KEY = "student-study-planner-v1";

interface LocalData { subjects: Subject[]; tasks: StudyTask[] }

function seed(): LocalData {
  const now = new Date().toISOString();
  const subjects: Subject[] = [
    { id: "s-math", name: "Mathematics", description: "Algebra, calculus and problem practice.", created_at: now },
    { id: "s-bio", name: "Biology", description: "Cells, genetics and revision notes.", created_at: now },
    { id: "s-eng", name: "English", description: "Reading, essay writing and vocabulary.", created_at: now },
  ];
  const tasks: StudyTask[] = [
    { id: uid(), subject_id: "s-math", title: "Revise quadratic equations", description: "Do examples 1–10 from the chapter.", date: offsetDate(0), start_time: "09:00", end_time: "10:00", completed: true, created_at: now },
    { id: uid(), subject_id: "s-bio", title: "Cell structure flashcards", description: "Review diagrams and label organelles.", date: offsetDate(0), start_time: "11:00", end_time: "12:00", completed: false, created_at: now },
    { id: uid(), subject_id: "s-eng", title: "Draft essay outline", description: "Plan introduction and three main points.", date: offsetDate(0), start_time: "16:00", end_time: "17:00", completed: false, created_at: now },
    { id: uid(), subject_id: "s-math", title: "Practice problem set", description: "Mixed questions, timed 30 minutes.", date: offsetDate(1), start_time: "09:00", end_time: "10:30", completed: false, created_at: now },
  ];
  return { subjects, tasks };
}

function loadLocal(): LocalData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as LocalData;
  } catch { /* corrupted storage → reseed */ }
  const data = seed();
  localStorage.setItem(KEY, JSON.stringify(data));
  return data;
}

function saveLocal(data: LocalData) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export async function fetchAll(): Promise<{ subjects: Subject[]; tasks: StudyTask[] }> {
  return loadLocal();
}

export async function createSubject(input: SubjectInput): Promise<Subject> {
  const data = loadLocal();
  const subject: Subject = { ...input, id: uid(), created_at: new Date().toISOString() };
  saveLocal({ ...data, subjects: [...data.subjects, subject] });
  return subject;
}

export async function updateSubject(id: string, input: SubjectInput): Promise<Subject> {
  const data = loadLocal();
  const subjects = data.subjects.map((s) => (s.id === id ? { ...s, ...input } : s));
  saveLocal({ ...data, subjects });
  return subjects.find((s) => s.id === id)!;
}

export async function deleteSubject(id: string): Promise<void> {
  const data = loadLocal();
  saveLocal({
    subjects: data.subjects.filter((s) => s.id !== id),
    tasks: data.tasks.filter((t) => t.subject_id !== id),
  });
}

export async function createTask(input: TaskInput): Promise<StudyTask> {
  const data = loadLocal();
  const task: StudyTask = { ...input, id: uid(), completed: false, created_at: new Date().toISOString() };
  saveLocal({ ...data, tasks: [...data.tasks, task] });
  return task;
}

export async function updateTask(id: string, input: TaskInput): Promise<StudyTask> {
  const data = loadLocal();
  const tasks = data.tasks.map((t) => (t.id === id ? { ...t, ...input } : t));
  saveLocal({ ...data, tasks });
  return tasks.find((t) => t.id === id)!;
}

export async function setTaskCompleted(id: string, completed: boolean): Promise<void> {
  const data = loadLocal();
  saveLocal({ ...data, tasks: data.tasks.map((t) => (t.id === id ? { ...t, completed } : t)) });
}

export async function deleteTask(id: string): Promise<void> {
  const data = loadLocal();
  saveLocal({ ...data, tasks: data.tasks.filter((t) => t.id !== id) });
}
