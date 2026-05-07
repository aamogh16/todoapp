export type Priority = "urgent" | "high" | "medium" | "low";

export interface Task {
  id: string;
  title: string;
  priority: Priority;
  source: string | null;
  requester: string | null;
  deadline: string | null; // ISO date (YYYY-MM-DD)
  notes: string | null;
  done: boolean;
  created_at: string;
  updated_at: string;
}

export type NewTask = {
  title: string;
  priority: Priority;
  source: string | null;
  requester: string | null;
  deadline: string | null;
  notes: string | null;
};

export const PRIORITIES: Priority[] = ["urgent", "high", "medium", "low"];

export const DEFAULT_SOURCES = [
  "Slack",
  "Email",
  "Jira",
  "1:1 meeting",
  "Standup",
  "Linear",
  "GitHub",
  "PR review",
  "Design review",
  "Customer ticket",
];
