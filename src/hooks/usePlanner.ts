"use client";
import { useCallback, useEffect, useState } from "react";
import { fetchAll } from "@/lib/data";
import type { StudyTask, Subject } from "@/lib/types";

export function usePlanner() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<StudyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const data = await fetchAll();
      setSubjects(data.subjects); setTasks(data.tasks);
    } catch (e) {
      setError(e instanceof Error ? `Could not load your data: ${e.message}` : "Could not load your data. Please try again.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const subjectById = useCallback((id: string) => subjects.find((s) => s.id === id), [subjects]);

  return { subjects, setSubjects, tasks, setTasks, loading, error, reload, subjectById, togglingId, setTogglingId };
}
export type Planner = ReturnType<typeof usePlanner>;
