import { computed, inject, Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import type { Member, Project, Role } from './models';
import { storage } from './storage';

const WORKSPACE_KEY = 'runway.workspace';

@Injectable({ providedIn: 'root' })
export class WorkspaceStore {
  private readonly api = inject(ApiService);
  private readonly selectedId = signal(storage.get(WORKSPACE_KEY));

  readonly projects = signal<Project[]>([]);
  readonly loaded = signal(false);
  readonly members = signal<Member[]>([]);

  readonly current = computed(
    () => this.projects().find((project) => project.id === this.selectedId()) ?? this.projects()[0] ?? null,
  );
  readonly currentId = computed(() => this.current()?.id ?? null);
  readonly role = computed<Role>(() => this.current()?.role ?? 'Viewer');
  readonly isAdmin = computed(() => this.role() === 'Admin');
  readonly canEdit = computed(() => this.role() !== 'Viewer');
  readonly membersById = computed(() => new Map(this.members().map((member) => [member.id, member])));

  async loadProjects(): Promise<void> {
    this.projects.set(await this.api.projects());
    this.loaded.set(true);
  }

  select(projectId: string): void {
    this.selectedId.set(projectId);
    storage.set(WORKSPACE_KEY, projectId);
  }

  async create(name: string, key: string): Promise<Project> {
    const project = await this.api.createProject({ name, key });
    this.projects.update((projects) => [...projects, project]);
    this.select(project.id);
    return project;
  }

  async loadMembers(projectId: string): Promise<void> {
    const members = await this.api.members(projectId);
    if (this.currentId() === projectId) this.members.set(members);
  }

  async invite(email: string, role: Role): Promise<Member> {
    const projectId = this.requireId();
    const member = await this.api.addMember(projectId, { email, role });
    if (this.currentId() === projectId) this.members.update((members) => [...members, member]);
    return member;
  }

  async changeRole(userId: string, role: Role): Promise<void> {
    const projectId = this.requireId();
    const previous = this.membersById().get(userId)?.role;
    const setRole = (value: Role) =>
      this.members.update((members) => members.map((m) => (m.id === userId ? { ...m, role: value } : m)));
    setRole(role);
    try {
      await this.api.updateMember(projectId, userId, role);
    } catch (err) {
      if (previous) setRole(previous);
      throw err;
    }
  }

  async removeMember(userId: string): Promise<void> {
    await this.api.removeMember(this.requireId(), userId);
    this.members.update((members) => members.filter((member) => member.id !== userId));
  }

  private requireId(): string {
    const id = this.currentId();
    if (!id) throw new Error('No workspace is selected.');
    return id;
  }
}
