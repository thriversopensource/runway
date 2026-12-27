import { Injectable, signal } from '@angular/core';
import type { Status } from './models';

/** Which overlay is open. The drawer can sit underneath one of the modals. */
@Injectable({ providedIn: 'root' })
export class UiStore {
  readonly taskId = signal<string | null>(null);
  readonly createStatus = signal<Status | null>(null);
  readonly searchOpen = signal(false);
  readonly workspaceFormOpen = signal(false);
  /** True while the drawer holds an unsaved description. */
  readonly drawerDirty = signal(false);

  openTask(id: string): void {
    if (id === this.taskId() || !this.confirmDiscard()) return;
    this.taskId.set(id);
  }
  closeTask(): void {
    if (this.confirmDiscard()) this.taskId.set(null);
  }
  openCreate(status: Status = 'todo'): void {
    this.createStatus.set(status);
  }

  /** Escape closes only the topmost overlay. */
  closeTopmost(): void {
    if (this.searchOpen()) this.searchOpen.set(false);
    else if (this.workspaceFormOpen()) this.workspaceFormOpen.set(false);
    else if (this.createStatus()) this.createStatus.set(null);
    else if (this.taskId()) this.closeTask();
  }

  private confirmDiscard(): boolean {
    if (this.drawerDirty() && !window.confirm('Discard your unsaved description changes?')) return false;
    this.drawerDirty.set(false);
    return true;
  }
}
