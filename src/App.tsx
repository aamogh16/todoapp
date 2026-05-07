import { useMemo, useState } from "react";
import { Plus, Inbox, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TaskForm } from "@/components/TaskForm";
import { TaskItem } from "@/components/TaskItem";
import { store } from "@/lib/store";
import type { NewTask, Priority, Task } from "@/types";
import { PRIORITIES } from "@/types";
import { cn } from "@/lib/utils";

type View = "active" | "archive";
type SortKey = "deadline" | "priority" | "created";

const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function App() {
  const [tasks, setTasks] = useState<Task[]>(() => store.list());
  const [view, setView] = useState<View>("active");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [sortKey, setSortKey] = useState<SortKey>("deadline");
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  function handleCreate(input: NewTask) {
    const created = store.create(input);
    setTasks((prev) => [created, ...prev]);
    setAddOpen(false);
  }

  function handleUpdate(input: NewTask) {
    if (!editing) return;
    const updated = store.update(editing.id, input);
    if (!updated) return;
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setEditing(null);
  }

  function handleToggleDone(task: Task, done: boolean) {
    const updated = store.update(task.id, { done });
    if (!updated) return;
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  function handleDelete(task: Task) {
    store.remove(task.id);
    setTasks((prev) => prev.filter((t) => t.id !== task.id));
  }

  const allSources = useMemo(() => {
    const set = new Set<string>();
    for (const t of tasks) if (t.source) set.add(t.source);
    return Array.from(set).sort();
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = tasks.filter((t) => (view === "active" ? !t.done : t.done));

    if (q) {
      list = list.filter((t) => {
        const hay = [t.title, t.source, t.requester, t.notes]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(q);
      });
    }
    if (priorityFilter !== "all") {
      list = list.filter((t) => t.priority === priorityFilter);
    }
    if (sourceFilter !== "all") {
      list = list.filter((t) => t.source === sourceFilter);
    }

    const sorted = [...list].sort((a, b) => {
      if (sortKey === "priority") {
        const diff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        if (diff !== 0) return diff;
      }
      if (sortKey === "deadline") {
        const ad = a.deadline ? new Date(a.deadline).getTime() : Infinity;
        const bd = b.deadline ? new Date(b.deadline).getTime() : Infinity;
        if (ad !== bd) return ad - bd;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return sorted;
  }, [tasks, view, search, priorityFilter, sourceFilter, sortKey]);

  const counts = useMemo(
    () => ({
      active: tasks.filter((t) => !t.done).length,
      done: tasks.filter((t) => t.done).length,
    }),
    [tasks]
  );

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
            <p className="text-sm text-muted-foreground">
              {counts.active} active · {counts.done} done
            </p>
          </div>
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="mr-1 h-4 w-4" /> New
          </Button>
        </header>

        <div className="mb-4 flex gap-1 rounded-lg border bg-secondary/40 p-1">
          <button
            onClick={() => setView("active")}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              view === "active"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Inbox className="h-4 w-4" /> Active
          </button>
          <button
            onClick={() => setView("archive")}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              view === "archive"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Archive className="h-4 w-4" /> Archive
          </button>
        </div>

        <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
          <Input
            placeholder="Search…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={priorityFilter}
            onValueChange={(v) => setPriorityFilter(v as Priority | "all")}
          >
            <SelectTrigger className="sm:w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              {PRIORITIES.map((p) => (
                <SelectItem key={p} value={p} className="capitalize">
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="sm:w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sources</SelectItem>
              {allSources.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
            <SelectTrigger className="sm:w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="deadline">Sort: deadline</SelectItem>
              <SelectItem value="priority">Sort: priority</SelectItem>
              <SelectItem value="created">Sort: created</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {visibleTasks.length === 0 ? (
          <div className="rounded-lg border border-dashed py-12 text-center text-sm text-muted-foreground">
            {view === "active"
              ? "Nothing here. Add a task to get started."
              : "No archived tasks yet."}
          </div>
        ) : (
          <ul className="space-y-2">
            {visibleTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleDone={handleToggleDone}
                onEdit={(t) => setEditing(t)}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}
      </div>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New task</DialogTitle>
          </DialogHeader>
          <TaskForm
            knownSources={allSources}
            onSubmit={handleCreate}
            onCancel={() => setAddOpen(false)}
            submitLabel="Add task"
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit task</DialogTitle>
          </DialogHeader>
          <TaskForm
            initial={editing}
            knownSources={allSources}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
            submitLabel="Save"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
