import { Component, computed, inject } from '@angular/core';
import { LABELS, PRIORITIES, STATUSES, type Label, type Priority } from '../../core/models';
import { TaskStore } from '../../core/task.store';
import { WorkspaceStore } from '../../core/workspace.store';

@Component({
  selector: 'app-filter-bar',
  template: `
    <div class="filter-group">
      <input
        #q
        class="filter-input"
        type="search"
        aria-label="Filter issues"
        [placeholder]="'Filter by title or ' + (workspace.current()?.key ?? '') + '-ID...'"
        [value]="store.filters().q"
        (input)="store.setFilters({ q: q.value })"
      />
      <select #priority class="filter-select" aria-label="Priority" (change)="setPriority(priority.value)">
        <option value="" [selected]="!store.filters().priority">All Priorities</option>
        @for (option of priorities; track option.id) {
          <option [value]="option.id" [selected]="store.filters().priority === option.id">{{ option.label }}</option>
        }
      </select>
      <select #label class="filter-select" aria-label="Label" (change)="setLabel(label.value)">
        <option value="" [selected]="!store.filters().label">All Labels</option>
        @for (option of labels; track option) {
          <option [value]="option" [selected]="store.filters().label === option">{{ option }}</option>
        }
      </select>
      <select
        #assignee
        class="filter-select"
        aria-label="Assignee"
        (change)="store.setFilters({ assigneeId: assignee.value })"
      >
        <option value="" [selected]="!store.filters().assigneeId">All Assignees</option>
        @for (member of workspace.members(); track member.id) {
          <option [value]="member.id" [selected]="store.filters().assigneeId === member.id">{{ member.name }}</option>
        }
      </select>
      @if (scopeLabel(); as scope) {
        <button
          type="button"
          class="scope"
          [attr.aria-label]="'Remove filter: ' + scope"
          (click)="store.setFilters({ scope: '' })"
        >
          {{ scope }} <span aria-hidden="true">✕</span>
        </button>
      }
      <button type="button" class="btn btn-ghost btn-sm" (click)="store.resetFilters()">Reset</button>
    </div>
    <div class="muted summary" aria-live="polite">
      Showing {{ store.filtered().length }} of {{ store.tasks().length }} issues
    </div>
  `,
  host: { class: 'filter-bar' },
  styles: `
    .summary { font-size: 12px; }
    .scope {
      height: 30px; padding: 0 10px; border-radius: var(--radius-sm); font-size: 12.5px; font-weight: 500;
      background: var(--accent-soft); color: var(--accent-text);
    }
  `,
})
export class FilterBar {
  protected readonly store = inject(TaskStore);
  protected readonly workspace = inject(WorkspaceStore);
  protected readonly priorities = PRIORITIES;
  protected readonly labels = LABELS;

  /** Quick filters can narrow by status, which has no dropdown here, so it is shown as a chip. */
  protected readonly scopeLabel = computed(() => {
    const { scope } = this.store.filters();
    return scope === 'open' ? 'Open issues' : (STATUSES.find((status) => status.id === scope)?.label ?? '');
  });

  protected setPriority(value: string): void {
    this.store.setFilters({ priority: value as Priority | '' });
  }
  protected setLabel(value: string): void {
    this.store.setFilters({ label: value as Label | '' });
  }
}
