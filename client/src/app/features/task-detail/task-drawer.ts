import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { errorMessage } from '../../core/api.service';
import { PRIORITIES, STATUSES, type Priority, type Status, type Task } from '../../core/models';
import { TaskStore } from '../../core/task.store';
import { ToastService } from '../../core/toast.service';
import { UiStore } from '../../core/ui.store';
import { WorkspaceStore } from '../../core/workspace.store';
import { LabelPills, PriorityPill } from '../../shared/badges';
import { LabelPicker } from '../../shared/label-picker';
import { Markdown } from './markdown';

@Component({
  selector: 'app-task-drawer',
  imports: [CdkTrapFocus, LabelPicker, LabelPills, Markdown, PriorityPill],
  templateUrl: './task-drawer.html',
  styleUrl: './task-drawer.css',
})
export class TaskDrawer {
  protected readonly ui = inject(UiStore);
  protected readonly workspace = inject(WorkspaceStore);
  private readonly store = inject(TaskStore);
  private readonly toast = inject(ToastService);

  protected readonly statuses = STATUSES;
  protected readonly priorities = PRIORITIES;
  protected readonly task = computed(() => this.store.tasks().find((task) => task.id === this.ui.taskId()));

  // These start afresh whenever a different task is opened.
  protected readonly editing = linkedSignal({ source: this.ui.taskId, computation: () => false });
  protected readonly confirmingDelete = linkedSignal({ source: this.ui.taskId, computation: () => false });
  protected readonly deleting = signal(false);

  protected setStatus(task: Task, value: string): void {
    this.store.setStatus(task.id, value as Status);
  }
  protected setPriority(task: Task, value: string): void {
    void this.store.update(task.id, { priority: value as Priority });
  }
  protected setAssignee(task: Task, value: string): void {
    void this.store.update(task.id, { assigneeId: value || null });
  }
  protected setLabels(task: Task, labels: Task['labels']): void {
    void this.store.update(task.id, { labels });
  }
  protected setDueDate(task: Task, value: string): void {
    // While a year is being typed the field briefly reports dates such as 0002-01-05.
    if (value && value < '2000') return;
    if (value !== (task.dueDate ?? '')) void this.store.update(task.id, { dueDate: value || null });
  }

  protected saveTitle(task: Task, field: HTMLTextAreaElement): void {
    const title = field.value.replace(/\s+/g, ' ').trim();
    field.value = title || task.title;
    if (title && title !== task.title) void this.store.update(task.id, { title });
  }
  protected cancelTitle(event: Event, task: Task, field: HTMLTextAreaElement): void {
    event.preventDefault();
    field.value = task.title;
    field.blur();
  }

  protected trackDirty(task: Task, value: string): void {
    this.ui.drawerDirty.set(value !== task.description);
  }
  protected cancelEdit(): void {
    this.editing.set(false);
    this.ui.drawerDirty.set(false);
  }
  protected saveDescription(task: Task, description: string): void {
    this.cancelEdit();
    if (description !== task.description) void this.store.update(task.id, { description });
  }

  protected async remove(task: Task): Promise<void> {
    this.deleting.set(true);
    try {
      await this.store.remove(task.id);
      this.ui.drawerDirty.set(false);
      this.ui.closeTask();
      this.toast.info(`${task.ticketKey} deleted`);
    } catch (err) {
      this.toast.error(errorMessage(err));
    } finally {
      this.deleting.set(false);
      this.confirmingDelete.set(false);
    }
  }
}
