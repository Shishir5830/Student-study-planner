export interface Subject {
  id: string;
  name: string;
  description: string;
  created_at: string;
}

export interface StudyTask {
  id: string;
  subject_id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM
  end_time: string; // HH:MM
  completed: boolean;
  created_at: string;
}

export type SubjectInput = Pick<Subject, "name" | "description">;
export type TaskInput = Omit<StudyTask, "id" | "completed" | "created_at">;
