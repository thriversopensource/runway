import { Component, computed, effect, inject, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { errorMessage } from '../../core/api.service';
import { TaskStore } from '../../core/task.store';
import { ToastService } from '../../core/toast.service';
import { UiStore } from '../../core/ui.store';
import { WorkspaceStore } from '../../core/workspace.store';
import { SearchModal } from '../../features/search/search-modal';
import { CreateTaskModal } from '../../features/task-detail/create-task-modal';
import { TaskDrawer } from '../../features/task-detail/task-drawer';
import { WorkspaceModal } from '../../features/team/workspace-modal';
import { Sidebar } from './sidebar';

const TITLES: Record<string, string> = {
  '/board': 'Engineering Board',
  '/list': 'All Issues — List',
  '/team': 'Team & RBAC',
};

@Component({
  selector: 'app-shell',
  imports: [
    CreateTaskModal,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    SearchModal,
    Sidebar,
    TaskDrawer,
    WorkspaceModal,
  ],
  template: `
    <div class="app-shell">
      <app-sidebar />
      <main class="main-area">
        @if (workspace.current(); as project) {
          <header class="topbar">
            <div class="topbar-left">
              <div class="breadcrumb">
                <span class="breadcrumb-muted">{{ project.name }}</span>
                <span class="breadcrumb-muted">/</span>
                <h1 class="breadcrumb-current">{{ title() }}</h1>
              </div>
              @if (url() !== '/team') {
                <nav class="segmented" aria-label="Task view">
                  <a class="seg-btn" routerLink="/board" routerLinkActive="active" ariaCurrentWhenActive="page">
                    <span aria-hidden="true">▦</span> Board
                  </a>
                  <a class="seg-btn" routerLink="/list" routerLinkActive="active" ariaCurrentWhenActive="page">
                    <span aria-hidden="true">☰</span> List
                  </a>
                </nav>
              }
            </div>
            <div class="topbar-right">
              <button type="button" class="search-trigger" (click)="ui.searchOpen.set(true)">
                <span class="search-hint">⌕ Search issues, IDs, labels...</span>
                <span class="kbd">{{ searchKey }}</span>
              </button>
              @if (workspace.canEdit()) {
                <button type="button" class="btn btn-primary" (click)="ui.openCreate()">+ New Task</button>
              }
            </div>
          </header>
          <router-outlet />
        } @else if (workspace.loaded()) {
          <div class="empty-state">
            <h2>Create your first workspace</h2>
            <p>A workspace holds one team's board. To join an existing one, ask its Admin to invite your email address.</p>
            <button type="button" class="btn btn-primary" (click)="ui.workspaceFormOpen.set(true)">+ New Workspace</button>
          </div>
        }
      </main>
    </div>

    <app-task-drawer />
    @if (ui.createStatus(); as status) {
      <app-create-task-modal [initialStatus]="status" animate.leave="fade-out" />
    }
    @if (ui.workspaceFormOpen()) {
      <app-workspace-modal animate.leave="fade-out" />
    }
    @if (ui.searchOpen()) {
      <app-search-modal animate.leave="fade-out" />
    }
  `,
  styles: `
    .breadcrumb { white-space: nowrap; }
    .search-trigger { min-width: 120px; flex: 0 1 260px; overflow: hidden; }
    .search-hint { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .topbar-right { min-width: 0; flex: 1; justify-content: flex-end; }
  `,
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class Shell {
  protected readonly ui = inject(UiStore);
  protected readonly workspace = inject(WorkspaceStore);
  private readonly tasks = inject(TaskStore);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  protected readonly searchKey = navigator.userAgent.includes('Mac') ? '⌘K' : 'Ctrl K';
  protected readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly title = computed(() => TITLES[this.url()] ?? '');

  constructor() {
    this.workspace.loadProjects().catch((err: unknown) => this.toast.error(errorMessage(err)));

    effect(() => {
      const projectId = this.workspace.currentId();
      if (!projectId) return;
      untracked(() => {
        this.ui.drawerDirty.set(false);
        this.ui.taskId.set(null);
        this.workspace.members.set([]);
        void this.tasks.open(projectId);
        this.workspace.loadMembers(projectId).catch((err: unknown) => this.toast.error(errorMessage(err)));
      });
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (this.workspace.current()) this.ui.searchOpen.set(true);
    } else if (event.key === 'Escape' && !event.defaultPrevented) {
      this.ui.closeTopmost();
    }
  }
}
