import { CdkDrag, type CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { Component, inject } from '@angular/core';
import type { Status, Task } from '../../core/models';
import { TaskStore } from '../../core/task.store';
import { UiStore } from '../../core/ui.store';
import { WorkspaceStore } from '../../core/workspace.store';
import { TaskCard } from './task-card';

@Component({
  selector: 'app-kanban-board',
  imports: [CdkDrag, CdkDropList, CdkDropListGroup, CdkScrollable, TaskCard],
  template: `
    <section class="board-wrap" cdkDropListGroup cdkScrollable aria-label="Kanban board">
      @for (column of store.columns(); track column.id) {
        <div class="kanban-col">
          <div class="col-header">
            <div class="col-title-wrap">
              <span class="status-dot" [style.background]="column.dot"></span>
              <h2 class="col-title">{{ column.label }}</h2>
              <span class="col-count">{{ column.tasks.length }}</span>
            </div>
            @if (workspace.canEdit()) {
              <button
                type="button"
                class="btn btn-ghost btn-sm add"
                [title]="'Add to ' + column.label"
                [attr.aria-label]="'Add task to ' + column.label"
                (click)="ui.openCreate(column.id)"
              >
                +
              </button>
            }
          </div>
          <div
            class="col-cards"
            cdkDropList
            cdkScrollable
            [cdkDropListData]="column.id"
            [cdkDropListDisabled]="!workspace.canEdit()"
            (cdkDropListDropped)="drop($event)"
          >
            @for (task of column.tasks; track task.id) {
              <app-task-card
                cdkDrag
                [cdkDragData]="task"
                [cdkDragStartDelay]="dragDelay"
                [task]="task"
                role="button"
                tabindex="0"
                [attr.aria-label]="task.ticketKey + ': ' + task.title"
                (click)="ui.openTask(task.id)"
                (keydown.enter)="ui.openTask(task.id)"
              />
            }
          </div>
        </div>
      }
    </section>
  `,
  host: { style: 'display: contents' },
  styles: `
    .add { padding: 0 6px; }
  `,
})
export class KanbanBoard {
  protected readonly store = inject(TaskStore);
  protected readonly ui = inject(UiStore);
  protected readonly workspace = inject(WorkspaceStore);
  /** On touch screens a short hold starts a drag, so swiping still scrolls. */
  protected readonly dragDelay = { touch: 200, mouse: 0 };

  protected drop(event: CdkDragDrop<Status, Status, Task>): void {
    if (event.previousContainer === event.container && event.previousIndex === event.currentIndex) return;
    this.store.move(event.item.data.id, event.container.data, event.currentIndex);
  }
}
