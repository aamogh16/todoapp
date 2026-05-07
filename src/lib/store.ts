import type { NewTask, Task } from "@/types";

const STORAGE_KEY = "todoapp.tasks.v1";

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function read(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Task[];
  } catch {
    return [];
  }
}

function write(tasks: Task[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export const store = {
  list(): Task[] {
    return read();
  },

  create(input: NewTask): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: uuid(),
      title: input.title,
      priority: input.priority,
      source: input.source,
      requester: input.requester,
      deadline: input.deadline,
      notes: input.notes,
      done: false,
      created_at: now,
      updated_at: now,
    };
    const next = [task, ...read()];
    write(next);
    return task;
  },

  update(id: string, patch: Partial<NewTask> & { done?: boolean }): Task | null {
    const tasks = read();
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const prev = tasks[idx];
    const next: Task = {
      ...prev,
      ...("title" in patch && patch.title !== undefined ? { title: patch.title } : {}),
      ...("priority" in patch && patch.priority !== undefined ? { priority: patch.priority } : {}),
      ...("source" in patch ? { source: patch.source ?? null } : {}),
      ...("requester" in patch ? { requester: patch.requester ?? null } : {}),
      ...("deadline" in patch ? { deadline: patch.deadline ?? null } : {}),
      ...("notes" in patch ? { notes: patch.notes ?? null } : {}),
      ...(patch.done !== undefined ? { done: patch.done } : {}),
      updated_at: new Date().toISOString(),
    };
    tasks[idx] = next;
    write(tasks);
    return next;
  },

  remove(id: string): void {
    write(read().filter((t) => t.id !== id));
  },

  knownSources(): string[] {
    const set = new Set<string>();
    for (const t of read()) {
      if (t.source && t.source.trim()) set.add(t.source);
    }
    return Array.from(set).sort();
  },
};
