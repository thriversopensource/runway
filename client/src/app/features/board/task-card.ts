import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import type { Task } from '../../core/models';
import { WorkspaceStore } from '../../core/workspace.store';
import { Avatar } from '../../shared/avatar';
import { LabelPills, PriorityPill } from '../../shared/badges';

@Component({
  selector: 'app-task-card',
  imports: [Avatar, DatePipe, LabelPills, PriorityPill],
  template: `
    <article class="task-card">
      <div class="card-top">
        <span class="ticket-id">{{ task().ticketKey }}</span>
        <app-priority-pill [priority]="task().priority" />
      </div>
      <div class="card-title">{{ task().title }}</div>
      <div class="card-footer">
        <app-label-pills [labels]="task().labels" />
        <div class="card-meta">
          @if (task().dueDate; as due) {
            <span class="due-tag">{{ due | date: 'MMM dd' }}</span>
          }
          @if (assignee(); as user) {
            <app-avatar [user]="user" [small]="true" />
          }
        </div>
      </div>
    </article>
  `,
  styles: `
    .card-meta { display: flex; align-items: center; gap: 6px; margin-left: auto; white-space: nowrap; }
  `,
})
export class TaskCard {
  readonly task = input.required<Task>();
  private readonly workspace = inject(WorkspaceStore);
  protected readonly assignee = computed(() => this.workspace.membersById().get(this.task().assigneeId ?? ''));
}
