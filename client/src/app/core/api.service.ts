import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, map, type Observable } from 'rxjs';
import type { Member, NewTask, Project, Role, Task, TaskChanges, User } from './models';

const BASE = '/api/v1';

export interface Session {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  register(body: { name: string; email: string; password: string }): Promise<Session> {
    return firstValueFrom(this.http.post<Session>(`${BASE}/auth/register`, body));
  }
  login(body: { email: string; password: string }): Promise<Session> {
    return firstValueFrom(this.http.post<Session>(`${BASE}/auth/login`, body));
  }
  me(): Promise<User> {
    return unwrap(this.http.get<{ user: User }>(`${BASE}/auth/me`), 'user');
  }

  projects(): Promise<Project[]> {
    return unwrap(this.http.get<{ projects: Project[] }>(`${BASE}/projects`), 'projects');
  }
  createProject(body: { name: string; key: string }): Promise<Project> {
    return unwrap(this.http.post<{ project: Project }>(`${BASE}/projects`, body), 'project');
  }

  members(projectId: string): Promise<Member[]> {
    return unwrap(this.http.get<{ members: Member[] }>(`${BASE}/projects/${projectId}/members`), 'members');
  }
  addMember(projectId: string, body: { email: string; role: Role }): Promise<Member> {
    return unwrap(this.http.post<{ member: Member }>(`${BASE}/projects/${projectId}/members`, body), 'member');
  }
  updateMember(projectId: string, userId: string, role: Role): Promise<Member> {
    return unwrap(
      this.http.patch<{ member: Member }>(`${BASE}/projects/${projectId}/members/${userId}`, { role }),
      'member',
    );
  }
  removeMember(projectId: string, userId: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${BASE}/projects/${projectId}/members/${userId}`));
  }

  tasks(projectId: string): Promise<Task[]> {
    return unwrap(this.http.get<{ tasks: Task[] }>(`${BASE}/projects/${projectId}/tasks`), 'tasks');
  }
  createTask(projectId: string, body: NewTask): Promise<Task> {
    return unwrap(this.http.post<{ task: Task }>(`${BASE}/projects/${projectId}/tasks`, body), 'task');
  }
  /** `respaced` means the server renumbered the whole column, so other cards' positions changed too. */
  updateTask(taskId: string, changes: TaskChanges): Promise<{ task: Task; respaced: boolean }> {
    return firstValueFrom(
      this.http.patch<{ task: Task; respaced: boolean }>(`${BASE}/tasks/${taskId}`, changes),
    );
  }
  deleteTask(taskId: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${BASE}/tasks/${taskId}`));
  }
}

function unwrap<K extends string, T>(source: Observable<Record<K, T>>, key: K): Promise<T> {
  return firstValueFrom(source.pipe(map((body) => body[key])));
}

export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    const message = (err.error as { error?: { message?: unknown } } | null)?.error?.message;
    if (typeof message === 'string') return message;
    return 'Could not reach the Runway API. Check that the server is running.';
  }
  return 'Something went wrong. Please try again.';
}
