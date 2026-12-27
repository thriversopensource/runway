import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, computed, ElementRef, inject, linkedSignal, signal } from '@angular/core';
import type { Task } from '../../core/models';
import { matchesQuery } from '../../core/task-logic';
import { TaskStore } from '../../core/task.store';
import { UiStore } from '../../core/ui.store';
import { PriorityPill } from '../../shared/badges';

@Component({
  selector: 'app-search-modal',
  imports: [CdkTrapFocus, PriorityPill],
  template: `
    <div class="modal-backdrop fade-in" #backdrop (click)="$event.target === backdrop && close()">
      <div class="modal-card" role="dialog" aria-modal="true" aria-label="Search issues" cdkTrapFocus cdkTrapFocusAutoCapture>
        <div class="search-head">
          <span class="muted" aria-hidden="true">⌕</span>
          <input
            #input
            class="bare-input"
            cdkFocusInitial
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results"
            aria-label="Search issues"
            [attr.aria-activedescendant]="results().length ? 'search-result-' + active() : null"
            autocomplete="off"
            placeholder="Jump to any issue by ID, title, label, or assignee..."
            (input)="query.set(input.value)"
            (keydown)="onKeydown($event)"
          />
          <span class="kbd">ESC</span>
        </div>
        <div class="results" id="search-results" role="listbox" aria-label="Issues">
          @for (task of results(); track task.id; let i = $index) {
            <button
              type="button"
              class="nav-item"
              role="option"
              tabindex="-1"
              [id]="'search-result-' + i"
              [class.active]="i === active()"
              [attr.aria-selected]="i === active()"
              (mousemove)="active.set(i)"
              (click)="open(task)"
            >
              <span class="nav-item-left">
                <span class="ticket-id">{{ task.ticketKey }}</span>
                <span class="result-title">{{ task.title }}</span>
              </span>
              <app-priority-pill [priority]="task.priority" />
            </button>
          } @empty {
            <div class="muted none">No matching issues found.</div>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    .modal-card { width: min(540px, 100%); }
    .search-head {
      padding: 12px 16px; border-bottom: 1px solid var(--border-subtle);
      display: flex; align-items: center; gap: 10px;
    }
    .bare-input { border: none; outline: none; background: none; width: 100%; font-size: 14.5px; }
    .results { max-height: 320px; overflow-y: auto; padding: 8px; }
    .nav-item { padding: 9px 12px; gap: 10px; }
    .nav-item:hover:not(.active) { background: none; }
    .nav-item-left { min-width: 0; }
    .ticket-id { flex-shrink: 0; }
    .result-title { color: var(--text-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .none { padding: 18px; text-align: center; }
  `,
})
export class SearchModal {
  private readonly store = inject(TaskStore);
  private readonly ui = inject(UiStore);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly query = signal('');
  /** Searches the whole workspace, ignoring the board's filters. An exact ticket key comes first. */
  protected readonly results = computed(() => {
    const query = this.query().trim();
    const rank = (task: Task) => (task.ticketKey.toLowerCase() === query.toLowerCase() ? 0 : 1);
    return this.store
      .tasks()
      .filter((task) => matchesQuery(task, query, this.store.assigneeName(task)))
      .sort((a, b) => rank(a) - rank(b) || a.ticketKey.localeCompare(b.ticketKey, undefined, { numeric: true }));
  });
  protected readonly active = linkedSignal({ source: this.query, computation: () => 0 });

  protected onKeydown(event: KeyboardEvent): void {
    const results = this.results();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!results.length) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      this.active.update((index) => (index + step + results.length) % results.length);
      this.host.nativeElement.querySelector(`#search-result-${this.active()}`)?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const task = results[this.active()];
      if (task) this.open(task);
    }
  }

  protected open(task: Task): void {
    this.close();
    this.ui.openTask(task.id);
  }
  protected close(): void {
    this.ui.searchOpen.set(false);
  }
}
