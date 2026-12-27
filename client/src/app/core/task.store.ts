import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { ApiService, errorMessage } from './api.service';
import { AuthService } from './auth.service';
import { STATUSES, type NewTask, type Status, type Task, type TaskChanges } from './models';
import { byPosition, matchesFilters, NO_FILTERS, positionForDrop, type TaskFilters } from './task-logic';
import { ToastService } from './toast.service';
import { WorkspaceStore } from './workspace.store';

export type QuickFilter = 'open' | 'my_bugs' | 'p0' | 'review';

@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly workspace = inject(WorkspaceStore);

  readonly tasks = signal<Task[]>([]);
  readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  readonly filters = signal<TaskFilters>(NO_FILTERS);

  readonly filtered = computed(() => {
    const filters = this.filters();
    return this.tasks()
      .filter((task) => matchesFilters(task, filters, this.assigneeName(task)))
      .sort(byPosition);
  });
  readonly columns = computed(() =>
    STATUSES.map((status) => ({ ...status, tasks: this.filtered().filter((task) => task.status === status.id) })),
  );

  private readonly quickFilters = computed<Record<QuickFilter, TaskFilters>>(() => ({
    open: { ...NO_FILTERS, scope: 'open' },
    my_bugs: { ...NO_FILTERS, scope: 'open', label: 'bug', assigneeId: this.auth.user()?.id ?? '' },
    p0: { ...NO_FILTERS, priority: 'P0' },
    review: { ...NO_FILTERS, scope: 'in_review' },
  }));
  /** The quick filter the current filters correspond to, however they were reached. */
  readonly activeQuickFilter = computed(() => {
    const current = JSON.stringify(this.filters());
    const match = Object.entries(this.quickFilters()).find(([, filters]) => JSON.stringify(filters) === current);
    return (match?.[0] as QuickFilter | undefined) ?? null;
  });

  /** Last version of each task the server confirmed: what a failed update rolls back to. */
  private readonly confirmed = new Map<string, Task>();
  /** Updates to one task are sent one at a time, so they cannot arrive out of order. */
  private readonly queues = new Map<string, { pending: number; tail: Promise<void> }>();

  assigneeName(task: Task): string {
    return (task.assigneeId && this.workspace.membersById().get(task.assigneeId)?.name) || '';
  }

  setFilters(changes: Partial<TaskFilters>): void {
    this.filters.update((filters) => ({ ...filters, ...changes }));
  }
  resetFilters(): void {
    this.filters.set(NO_FILTERS);
  }
  applyQuickFilter(name: QuickFilter): void {
    this.filters.set(this.quickFilters()[name]);
  }

  /** Switches to a workspace: clears what is on screen, then loads its tasks. */
  async open(projectId: string): Promise<void> {
    this.tasks.set([]);
    this.resetFilters();
    this.state.set('loading');
    await this.reload(projectId);
  }

  async reload(projectId: string): Promise<void> {
    try {
      const tasks = await this.api.tasks(projectId);
      if (this.workspace.currentId() !== projectId) return;
      for (const task of tasks) this.confirmed.set(task.id, task);
      // Keep the optimistic version of anything still being saved.
      const local = new Map(this.tasks().map((task) => [task.id, task]));
      this.tasks.set(tasks.map((task) => (this.queues.has(task.id) ? (local.get(task.id) ?? task) : task)));
      this.state.set('ready');
    } catch (err) {
      if (this.workspace.currentId() !== projectId) return;
      if (this.state() === 'loading') this.state.set('error');
      this.toast.error(errorMessage(err));
    }
  }

  async create(input: NewTask): Promise<Task> {
    const projectId = this.workspace.currentId();
    if (!projectId) throw new Error('No workspace is selected.');
    const task = await this.api.createTask(projectId, input);
    this.confirmed.set(task.id, task);
    if (this.workspace.currentId() === projectId) this.tasks.update((tasks) => [...tasks, task]);
    return task;
  }

  /** Applies changes immediately, saves them, and rolls back with a toast if saving fails. */
  update(taskId: string, changes: TaskChanges): Promise<void> {
    this.replace(taskId, (task) => ({ ...task, ...changes }));
    const queue = this.queues.get(taskId) ?? { pending: 0, tail: Promise.resolve() };
    queue.pending++;
    queue.tail = queue.tail.then(() => this.save(taskId, changes, queue));
    this.queues.set(taskId, queue);
    return queue.tail;
  }

  private async save(taskId: string, changes: TaskChanges, queue: { pending: number }): Promise<void> {
    let respaced = false;
    try {
      const result = await this.api.updateTask(taskId, changes);
      this.confirmed.set(taskId, result.task);
      respaced = result.respaced;
    } catch (err) {
      this.toast.error(`Change not saved. ${errorMessage(err)}`);
      // The user's role may have been changed since the page loaded.
      if (err instanceof HttpErrorResponse && err.status === 403) this.workspace.loadProjects().catch(() => undefined);
    }
    if (--queue.pending > 0) return;

    this.queues.delete(taskId);
    const confirmed = this.confirmed.get(taskId);
    if (confirmed) this.replace(taskId, () => confirmed);
    const projectId = this.workspace.currentId();
    if (respaced && projectId) await this.reload(projectId);
  }

  move(taskId: string, status: Status, index: number): void {
    const others = this.tasks().filter((task) => task.status === status && task.id !== taskId).sort(byPosition);
    const visible = this.filtered().filter((task) => task.status === status && task.id !== taskId);
    void this.update(taskId, { status, position: positionForDrop(visible, others, index) });
  }

  /** Changes the column from the drawer; like the server, puts the task at the top of the new one. */
  setStatus(taskId: string, status: Status): void {
    this.move(taskId, status, 0);
  }

  async remove(taskId: string): Promise<void> {
    await this.api.deleteTask(taskId);
    this.confirmed.delete(taskId);
    this.tasks.update((tasks) => tasks.filter((task) => task.id !== taskId));
  }

  /** Mirrors the server, which unassigns someone's tasks when they leave the workspace. */
  unassign(userId: string): void {
    this.tasks.update((tasks) => tasks.map((t) => (t.assigneeId === userId ? { ...t, assigneeId: null } : t)));
    for (const [id, task] of this.confirmed) {
      if (task.assigneeId === userId) this.confirmed.set(id, { ...task, assigneeId: null });
    }
  }

  private replace(taskId: string, change: (task: Task) => Task): void {
    this.tasks.update((tasks) => tasks.map((task) => (task.id === taskId ? change(task) : task)));
  }
}
