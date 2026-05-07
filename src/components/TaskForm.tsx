import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SourceCombobox } from "./SourceCombobox";
import { PRIORITIES, type NewTask, type Priority, type Task } from "@/types";

interface Props {
  initial?: Task | null;
  knownSources: string[];
  onSubmit: (task: NewTask) => Promise<void> | void;
  onCancel?: () => void;
  submitLabel?: string;
}

export function TaskForm({
  initial,
  knownSources,
  onSubmit,
  onCancel,
  submitLabel = "Add task",
}: Props) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [source, setSource] = useState("");
  const [requester, setRequester] = useState("");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initial) {
      setTitle(initial.title);
      setPriority(initial.priority);
      setSource(initial.source ?? "");
      setRequester(initial.requester ?? "");
      setDeadline(initial.deadline ?? "");
      setNotes(initial.notes ?? "");
    } else {
      setTitle("");
      setPriority("medium");
      setSource("");
      setRequester("");
      setDeadline("");
      setNotes("");
    }
    setError(null);
  }, [initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        priority,
        source: source.trim() || null,
        requester: requester.trim() || null,
        deadline: deadline || null,
        notes: notes.trim() || null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="title">Task</Label>
        <Input
          id="title"
          autoFocus
          placeholder="What needs to get done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Priority</Label>
          <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRIORITIES.map((p) => (
                <SelectItem key={p} value={p} className="capitalize">
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="deadline">Deadline</Label>
          <Input
            id="deadline"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Source</Label>
          <SourceCombobox
            value={source}
            onChange={setSource}
            knownSources={knownSources}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="requester">Requester</Label>
          <Input
            id="requester"
            placeholder="Who's asking?"
            value={requester}
            onChange={(e) => setRequester(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <textarea
          id="notes"
          rows={3}
          className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="Optional context, links, etc."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <div className="flex items-center justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
