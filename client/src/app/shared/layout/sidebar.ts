import { Component, ElementRef, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import type { Project } from '../../core/models';
import { TaskStore, type QuickFilter } from '../../core/task.store';
import { ThemeService } from '../../core/theme.service';
import { UiStore } from '../../core/ui.store';
import { WorkspaceStore } from '../../core/workspace.store';
import { Avatar } from '../avatar';
import { BrandLogo } from '../brand-logo';

@Component({
  selector: 'app-sidebar',
  imports: [Avatar, BrandLogo, RouterLink, RouterLinkActive],
  template: `
    <div class="brand-header">
      <app-brand-logo />
      <!-- <span class="ticket-id version">MVP v1.0</span> -->
    </div>

    <div class="switcher">
      @if (workspace.current(); as current) {
        <button
          type="button"
          class="workspace-switcher"
          aria-haspopup="true"
          [attr.aria-expanded]="menuOpen()"
          (click)="menuOpen.set(!menuOpen())"
        >
          <span class="ws-left">
            <span class="ws-badge" [class.ws-badge-long]="current.key.length > 3">{{
              current.key
            }}</span>
            <span>
              <span class="ws-name">{{ current.name }}</span>
              <span class="ws-role">Workspace • {{ current.role }}</span>
            </span>
          </span>
          <span class="muted" aria-hidden="true">⇅</span>
        </button>
      }
      @if (menuOpen()) {
        <div class="ws-menu">
          @for (project of workspace.projects(); track project.id) {
            <button
              type="button"
              class="nav-item"
              [class.active]="project.id === workspace.currentId()"
              (click)="select(project)"
            >
              <span class="nav-item-left">
                <span class="ws-badge" [class.ws-badge-long]="project.key.length > 3">{{
                  project.key
                }}</span>
                <span class="ws-menu-name">{{ project.name }}</span>
              </span>
              <span class="ws-role">{{ project.role }}</span>
            </button>
          }
          <button type="button" class="nav-item ws-new" (click)="createWorkspace()">
            + New Workspace
          </button>
        </div>
      }
    </div>

    @if (workspace.current()) {
      <nav class="nav-section" aria-label="Workspace">
        <div class="nav-label">Workspace</div>
        <a
          class="nav-item"
          routerLink="/board"
          routerLinkActive="active"
          ariaCurrentWhenActive="page"
        >
          <span class="nav-item-left"><span aria-hidden="true">▦</span> Kanban Board</span>
          <span class="nav-count">{{ tasks.tasks().length }}</span>
        </a>
        <a
          class="nav-item"
          routerLink="/list"
          routerLinkActive="active"
          ariaCurrentWhenActive="page"
        >
          <span class="nav-item-left"><span aria-hidden="true">☰</span> List View</span>
        </a>
        <a
          class="nav-item"
          routerLink="/team"
          routerLinkActive="active"
          ariaCurrentWhenActive="page"
        >
          <span class="nav-item-left"><span aria-hidden="true">⛨</span> Team & RBAC</span>
          <span class="nav-count">{{ workspace.members().length }}</span>
        </a>
      </nav>

      <div class="nav-section" role="group" aria-label="Quick filters">
        <div class="nav-label">Quick Filters</div>
        @for (quick of quickFilters; track quick.id) {
          <button
            type="button"
            class="nav-item"
            [class.active]="tasks.activeQuickFilter() === quick.id"
            [attr.aria-pressed]="tasks.activeQuickFilter() === quick.id"
            (click)="toggleQuickFilter(quick.id)"
          >
            <span class="nav-item-left"
              ><span aria-hidden="true">{{ quick.icon }}</span> {{ quick.label }}</span
            >
          </button>
        }
      </div>
    }

    <div class="sidebar-footer">
      <button type="button" class="theme-toggle" (click)="theme.toggle()">
        <span>{{ theme.theme() === 'dark' ? '☀ Light Mode' : '☾ Dark Mode' }}</span>
        <span class="kbd">T</span>
      </button>
      @if (auth.user(); as user) {
        <div class="user-chip">
          <app-avatar [user]="user" />
          <div class="user-text">
            <div class="user-name">{{ user.name }}</div>
            <div class="user-role">
              @if (workspace.current(); as current) {
                {{ current.role }} • {{ current.name }}
              } @else {
                {{ user.email }}
              }
            </div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" (click)="auth.logout()">
            Sign out
          </button>
        </div>
      }
    </div>
  `,
  host: { class: 'sidebar', '(document:click)': 'closeOnOutsideClick($event)' },
  styles: `
    .version {
      font-size: 10.5px;
    }
    .switcher {
      position: relative;
    }
    .ws-name,
    .ws-role {
      display: block;
    }
    .ws-badge {
      flex-shrink: 0;
    }
    .ws-badge-long {
      font-size: 8.5px;
      letter-spacing: -0.03em;
    }
    .ws-menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: 20;
      padding: 5px;
      background: var(--bg-surface);
      border: 1px solid var(--border-default);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-modal);
    }
    .ws-menu .nav-item-left,
    .user-text {
      min-width: 0;
    }
    .ws-menu-name,
    .user-name,
    .user-role {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .ws-new {
      color: var(--accent-text);
    }
    .theme-toggle .kbd {
      margin-left: 0;
    }
    .user-text {
      flex: 1;
    }
    .user-name {
      font-size: 13px;
      font-weight: 600;
      line-height: 1.2;
    }
    .user-role {
      font-size: 11px;
      color: var(--text-muted);
    }
    .user-chip .btn {
      padding: 0 6px;
      font-weight: 500;
    }
  `,
})
export class Sidebar {
  protected readonly auth = inject(AuthService);
  protected readonly tasks = inject(TaskStore);
  protected readonly theme = inject(ThemeService);
  protected readonly workspace = inject(WorkspaceStore);
  private readonly ui = inject(UiStore);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly menuOpen = signal(false);
  protected readonly quickFilters: readonly { id: QuickFilter; label: string; icon: string }[] = [
    { id: 'open', label: 'All Open Issues', icon: '○' },
    { id: 'my_bugs', label: 'My Open Bugs', icon: '●' },
    { id: 'p0', label: 'P0 Critical', icon: '▲' },
    { id: 'review', label: 'In Review', icon: '◐' },
  ];

  protected select(project: Project): void {
    this.menuOpen.set(false);
    this.workspace.select(project.id);
  }

  protected createWorkspace(): void {
    this.menuOpen.set(false);
    this.ui.workspaceFormOpen.set(true);
  }

  protected toggleQuickFilter(id: QuickFilter): void {
    if (this.tasks.activeQuickFilter() === id) this.tasks.resetFilters();
    else this.tasks.applyQuickFilter(id);
    if (this.router.url === '/team') void this.router.navigateByUrl('/board');
  }

  protected closeOnOutsideClick(event: MouseEvent): void {
    const switcher = this.host.nativeElement.querySelector('.switcher');
    if (this.menuOpen() && !switcher?.contains(event.target as Node)) this.menuOpen.set(false);
  }
}
