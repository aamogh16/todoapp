import { useState } from "react";
import { format, parseISO, isPast, isToday, differenceInCalendarDays } from "date-fns";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PriorityBadge } from "./PriorityBadge";
import { cn } from "@/lib/utils";
import type { Task } from "@/types";

interface Props {
  task: Task;
  onToggleDone: (task: Task, done: boolean) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

function deadlineLabel(deadline: string) {
  const d = parseISO(deadline);
  const days = differenceInCalendarDays(d, new Date());
  if (isToday(d)) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days <= 7) return `In ${days}d`;
  return format(d, "MMM d");
}

export function TaskItem({ task, onToggleDone, onEdit, onDelete }: Props) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const overdue =
    !task.done &&
    task.deadline &&
    !isToday(parseISO(task.deadline)) &&
    isPast(parseISO(task.deadline));

  const dueToday =
    !task.done && task.deadline && isToday(parseISO(task.deadline));

  return (
    <li
      className={cn(
        "group flex items-start gap-3 rounded-lg border bg-card p-4 shadow-sm transition-colors",
        overdue && "border-red-300 bg-red-50/60 dark:border-red-900 dark:bg-red-950/30",
        task.done && "opacity-60"
      )}
    >
      <input
        type="checkbox"
        checked={task.done}
        onChange={(e) => onToggleDone(task, e.target.checked)}
        className="mt-1 h-4 w-4 cursor-pointer accent-primary"
        aria-label={task.done ? "Mark as not done" : "Mark as done"}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <span
            className={cn(
              "text-sm font-medium leading-snug",
              task.done && "line-through"
            )}
          >
            {task.title}
          </span>
          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onClick={() => onEdit(task)}
              aria-label="Edit task"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className={cn(
                "h-7 w-7",
                confirmDelete && "text-destructive"
              )}
              onClick={() => {
                if (confirmDelete) onDelete(task);
                else {
                  setConfirmDelete(true);
                  setTimeout(() => setConfirmDelete(false), 2500);
                }
              }}
              aria-label={confirmDelete ? "Confirm delete" : "Delete task"}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <PriorityBadge priority={task.priority} />
          {task.deadline && (
            <span
              className={cn(
                "rounded-md border px-1.5 py-0.5",
                overdue && "border-red-300 bg-red-100 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200",
                dueToday && "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200"
              )}
            >
              {deadlineLabel(task.deadline)}
            </span>
          )}
          {task.source && (
            <span className="rounded-md border bg-secondary px-1.5 py-0.5 text-secondary-foreground">
              {task.source}
            </span>
          )}
          {task.requester && (
            <span>· {task.requester}</span>
          )}
        </div>

        {task.notes && (
          <p className="mt-1 whitespace-pre-wrap text-xs text-muted-foreground">
            {task.notes}
          </p>
        )}
      </div>
    </li>
  );
}
