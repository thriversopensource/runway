import type { Label, Priority, Status, Task } from './models';

export const POSITION_STEP = 1000;

export interface TaskFilters {
  q: string;
  priority: Priority | '';
  label: Label | '';
  assigneeId: string;
  /** Set by the sidebar quick filters: 'open' hides Done, a status shows only that column. */
  scope: '' | 'open' | Status;
}
export const NO_FILTERS: TaskFilters = { q: '', priority: '', label: '', assigneeId: '', scope: '' };

export const byPosition = (a: Task, b: Task) => a.position - b.position || a.id.localeCompare(b.id);

/** Every word must appear somewhere in the ticket key, title, labels or assignee name. */
export function matchesQuery(task: Task, query: string, assigneeName: string): boolean {
  const haystack = `${task.ticketKey} ${task.title} ${task.labels.join(' ')} ${assigneeName}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word));
}

export function matchesFilters(task: Task, filters: TaskFilters, assigneeName: string): boolean {
  const { q, priority, label, assigneeId, scope } = filters;
  if (priority && task.priority !== priority) return false;
  if (label && !task.labels.includes(label)) return false;
  if (assigneeId && task.assigneeId !== assigneeId) return false;
  if (scope === 'open' ? task.status === 'done' : scope && task.status !== scope) return false;
  return matchesQuery(task, q.trim(), assigneeName);
}

/**
 * Position for a card dropped at `index` among the visible cards of a column. Filters can hide
 * cards, so the new position sits directly beside the visible neighbour in the full column.
 * Neither list may include the dragged card, and both must be sorted.
 */
export function positionForDrop(visible: Task[], column: Task[], index: number): number {
  const previous = visible[index - 1];
  const next = visible[index] ?? column[0];
  if (previous) {
    const after = column[column.indexOf(previous) + 1];
    return after ? (previous.position + after.position) / 2 : previous.position + POSITION_STEP;
  }
  if (!next) return POSITION_STEP;
  const before = column[column.indexOf(next) - 1];
  return before ? (before.position + next.position) / 2 : next.position - POSITION_STEP;
}
