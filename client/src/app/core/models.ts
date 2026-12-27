export type Role = 'Admin' | 'Member' | 'Viewer';
export type Status = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done';
export type Priority = 'P0' | 'P1' | 'P2' | 'P3';
export type Label = 'bug' | 'feature' | 'tech-debt' | 'security';
export type AvatarColor = 'cobalt' | 'sky' | 'indigo' | 'emerald' | 'amber';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarColor: AvatarColor;
}

export interface Member extends User {
  role: Role;
  joinedAt: string;
}

export interface Project {
  id: string;
  name: string;
  key: string;
  role: Role;
  memberCount: number;
}

export interface Task {
  id: string;
  projectId: string;
  ticketKey: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  labels: Label[];
  assigneeId: string | null;
  /** Calendar date, YYYY-MM-DD. */
  dueDate: string | null;
  position: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type NewTask = Pick<
  Task,
  'title' | 'description' | 'status' | 'priority' | 'labels' | 'assigneeId' | 'dueDate'
>;
export type TaskChanges = Partial<NewTask & Pick<Task, 'position'>>;

export const ROLES: readonly Role[] = ['Admin', 'Member', 'Viewer'];

export const STATUSES: readonly { id: Status; label: string; dot: string }[] = [
  { id: 'backlog', label: 'Backlog', dot: 'var(--st-backlog)' },
  { id: 'todo', label: 'To Do', dot: 'var(--st-todo)' },
  { id: 'in_progress', label: 'In Progress', dot: 'var(--st-progress)' },
  { id: 'in_review', label: 'In Review', dot: 'var(--st-review)' },
  { id: 'done', label: 'Done', dot: 'var(--st-done)' },
];

export const PRIORITIES: readonly { id: Priority; label: string }[] = [
  { id: 'P0', label: 'P0 — Urgent' },
  { id: 'P1', label: 'P1 — High' },
  { id: 'P2', label: 'P2 — Medium' },
  { id: 'P3', label: 'P3 — Low' },
];

export const LABELS: readonly Label[] = ['bug', 'feature', 'tech-debt', 'security'];
