import { Component, inject, input } from '@angular/core';
import { TaskStore } from '../../core/task.store';
import { UiStore } from '../../core/ui.store';
import { WorkspaceStore } from '../../core/workspace.store';
import { FilterBar } from './filter-bar';
import { KanbanBoard } from './kanban-board';
import { TaskList } from './task-list';

/** Board and list are two views of the same filtered tasks; the route decides which one shows. */
@Component({
  selector: 'app-tasks-page',
  imports: [FilterBar, KanbanBoard, TaskList],
  template: `
    <app-filter-bar />
    @switch (store.state()) {
      @case ('loading') {
        <div class="empty-state muted" role="status">Loading issues…</div>
      }
      @case ('error') {
        <div class="empty-state">
          <h2>Issues did not load</h2>
          <p>The Runway API could not be reached.</p>
          <button type="button" class="btn btn-secondary" (click)="retry()">Try again</button>
        </div>
      }
      @default {
        @if (store.tasks().length === 0) {
          <div class="empty-state">
            <h2>No issues yet</h2>
            @if (workspace.canEdit()) {
              <p>Create the first task to start this board.</p>
              <button type="button" class="btn btn-primary" (click)="ui.openCreate()">+ Create First Task</button>
            } @else {
              <p>Tasks appear here once someone on the team creates them.</p>
            }
          </div>
        } @else if (view() === 'list') {
          <app-task-list />
        } @else {
          <app-kanban-board />
        }
      }
    }
  `,
  host: { style: 'display: contents' },
})
export class TasksPage {
  readonly view = input<'board' | 'list'>('board');
  protected readonly store = inject(TaskStore);
  protected readonly ui = inject(UiStore);
  protected readonly workspace = inject(WorkspaceStore);

  protected retry(): void {
    const projectId = this.workspace.currentId();
    if (projectId) void this.store.open(projectId);
  }
}
