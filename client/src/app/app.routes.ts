import type { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guards';

const tasksPage = () => import('./features/board/tasks-page').then((m) => m.TasksPage);

export const routes: Routes = [
  {
    path: 'login',
    title: 'Sign in — Runway',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Create account — Runway',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/register').then((m) => m.Register),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'board' },
      { path: 'board', title: 'Board — Runway', data: { view: 'board' }, loadComponent: tasksPage },
      { path: 'list', title: 'List — Runway', data: { view: 'list' }, loadComponent: tasksPage },
      {
        path: 'team',
        title: 'Team & RBAC — Runway',
        loadComponent: () => import('./features/team/team-page').then((m) => m.TeamPage),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
