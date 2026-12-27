import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { STATUSES } from '../../core/models';
import { TaskStore } from '../../core/task.store';
import { UiStore } from '../../core/ui.store';
import { WorkspaceStore } from '../../core/workspace.store';
import { Avatar } from '../../shared/avatar';
import { LabelPills, PriorityPill } from '../../shared/badges';

@Component({
  selector: 'app-task-list',
  imports: [Avatar, DatePipe, LabelPills, PriorityPill],
  template: `
    <section class="list-wrap">
      <table class="list-table">
        <thead>
          <tr>
            <th style="width: 96px">ID</th>
            <th>Title</th>
            <th style="width: 130px">Status</th>
            <th style="width: 95px">Priority</th>
            <th style="width: 150px">Labels</th>
            <th style="width: 165px">Assignee</th>
            <th style="width: 95px">Due</th>
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.task.id) {
            <tr tabindex="0" (click)="ui.openTask(row.task.id)" (keydown.enter)="ui.openTask(row.task.id)">
              <td class="nowrap"><span class="ticket-id">{{ row.task.ticketKey }}</span></td>
              <td class="title">{{ row.task.title }}</td>
              <td class="nowrap">
                <span class="inline-row">
                  <span class="status-dot" [style.background]="row.status?.dot"></span>{{ row.status?.label }}
                </span>
              </td>
              <td><app-priority-pill [priority]="row.task.priority" /></td>
              <td><app-label-pills [labels]="row.task.labels" /></td>
              <td class="nowrap">
                @if (row.assignee; as user) {
                  <span class="inline-row"><app-avatar [user]="user" [small]="true" />{{ user.name }}</span>
                } @else {
                  <span class="muted">—</span>
                }
              </td>
              <td class="nowrap"><span class="due-tag">{{ (row.task.dueDate | date: 'MMM dd') ?? '—' }}</span></td>
            </tr>
          } @empty {
            <tr class="none"><td colspan="7" class="muted">No issues match these filters.</td></tr>
          }
        </tbody>
      </table>
    </section>
  `,
  host: { style: 'display: contents' },
  styles: `
    .title { font-weight: 600; overflow-wrap: anywhere; }
    .nowrap { white-space: nowrap; }
    .none td { text-align: center; padding: 28px; cursor: default; }
  `,
})
export class TaskList {
  private readonly store = inject(TaskStore);
  private readonly workspace = inject(WorkspaceStore);
  protected readonly ui = inject(UiStore);

  protected readonly rows = computed(() =>
    this.store
      .filtered()
      .slice()
      .sort((a, b) => a.ticketKey.localeCompare(b.ticketKey, undefined, { numeric: true }))
      .map((task) => ({
        task,
        status: STATUSES.find((status) => status.id === task.status),
        assignee: this.workspace.membersById().get(task.assigneeId ?? ''),
      })),
  );
}
