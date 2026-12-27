import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { ROLES, type Member, type Role } from '../../core/models';
import { TaskStore } from '../../core/task.store';
import { ToastService } from '../../core/toast.service';
import { WorkspaceStore } from '../../core/workspace.store';
import { Avatar } from '../../shared/avatar';
import { RoleBadge } from '../../shared/badges';

@Component({
  selector: 'app-team-page',
  imports: [Avatar, ReactiveFormsModule, RoleBadge],
  template: `
    <section class="page-pad">
      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Workspace Members & Access Control</h2>
            <p class="panel-sub">
              Project-level RBAC roles across {{ workspace.current()?.name }} ({{ workspace.current()?.key }})
            </p>
          </div>
          @if (workspace.isAdmin()) {
            <form class="invite" [formGroup]="invite" (ngSubmit)="sendInvite()">
              <input class="input email" type="email" aria-label="Email to invite" placeholder="dev@company.com" formControlName="email" />
              <select class="select role" aria-label="Role for the new member" formControlName="role">
                <option>Member</option>
                <option>Admin</option>
                <option>Viewer</option>
              </select>
              <button type="submit" class="btn btn-primary" [disabled]="inviting()">Invite</button>
            </form>
          }
        </div>
        @if (inviteError(); as message) {
          <div class="invite-error"><div class="form-error" role="alert">{{ message }}</div></div>
        }
        <table class="list-table flat">
          <thead>
            <tr>
              <th>Member</th>
              <th>Email</th>
              <th style="width: 110px">Access</th>
              @if (workspace.isAdmin()) {
                <th style="width: 140px">Role</th>
                <th style="width: 180px"><span class="sr-only">Actions</span></th>
              }
            </tr>
          </thead>
          <tbody>
            @for (member of workspace.members(); track member.id) {
              <tr>
                <td>
                  <div class="person">
                    <app-avatar [user]="member" />
                    <span class="name">{{ member.name }}</span>
                    @if (member.id === auth.user()?.id) {
                      <span class="muted you">you</span>
                    }
                  </div>
                </td>
                <td class="muted">{{ member.email }}</td>
                <td><app-role-badge [role]="member.role" /></td>
                @if (workspace.isAdmin()) {
                  <td>
                    <select
                      #role
                      class="filter-select role"
                      [attr.aria-label]="'Role for ' + member.name"
                      (change)="changeRole(member, role.value)"
                    >
                      @for (option of roles; track option) {
                        <option [value]="option" [selected]="member.role === option">{{ option }}</option>
                      }
                    </select>
                  </td>
                  <td class="actions">
                    @if (removing() === member.id) {
                      <button type="button" class="btn btn-ghost btn-sm" (click)="removing.set(null)">Cancel</button>
                      <button type="button" class="btn btn-danger btn-sm" (click)="remove(member)">Confirm</button>
                    } @else {
                      <button
                        type="button"
                        class="btn btn-ghost btn-sm"
                        [attr.aria-label]="'Remove ' + member.name"
                        (click)="removing.set(member.id)"
                      >
                        Remove
                      </button>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="panel-card">
        <div class="panel-head">
          <div>
            <h2 class="panel-title">Role Permissions Matrix</h2>
            <p class="panel-sub">Strict, opinionated MVP access boundaries</p>
          </div>
        </div>
        <table class="list-table flat">
          <thead>
            <tr>
              <th>Capability</th>
              @for (role of roles; track role) {
                <th style="width: 110px">{{ role }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of matrix; track row.capability) {
              <tr>
                <td>{{ row.capability }}</td>
                @for (role of roles; track role) {
                  @if (row.roles.includes(role)) {
                    <td><span role="img" aria-label="Allowed">✓</span></td>
                  } @else {
                    <td class="muted"><span role="img" aria-label="Not allowed">—</span></td>
                  }
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  host: { style: 'display: contents' },
  styles: `
    .invite { display: flex; gap: 8px; }
    .email { width: 210px; height: 34px; }
    .select.role { width: 115px; height: 34px; padding: 4px 8px; }
    .filter-select.role { width: 115px; }
    .invite-error { padding: 12px 20px 0; }
    .flat { border: none; border-radius: 0; box-shadow: none; }
    .flat tbody tr { cursor: default; }
    .person { display: flex; align-items: center; gap: 10px; }
    .name { font-weight: 600; }
    .you { font-size: 11.5px; }
    .actions { text-align: right; white-space: nowrap; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  `,
})
export class TeamPage {
  protected readonly auth = inject(AuthService);
  protected readonly workspace = inject(WorkspaceStore);
  private readonly tasks = inject(TaskStore);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly roles = ROLES;
  protected readonly matrix: readonly { capability: string; roles: readonly Role[] }[] = [
    { capability: 'View boards, tasks, and Markdown descriptions', roles: ROLES },
    { capability: 'Create, edit, and drag-and-drop tasks', roles: ['Admin', 'Member'] },
    { capability: 'Delete tasks', roles: ['Admin'] },
    { capability: 'Invite members & assign RBAC roles', roles: ['Admin'] },
  ];

  protected readonly invite = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    role: this.fb.control<Role>('Member'),
  });
  protected readonly inviting = signal(false);
  protected readonly inviteError = signal('');
  protected readonly removing = signal<string | null>(null);

  protected async sendInvite(): Promise<void> {
    if (this.inviting()) return;
    if (this.invite.invalid) {
      this.inviteError.set('Enter a valid email address.');
      return;
    }
    this.inviting.set(true);
    this.inviteError.set('');
    try {
      const { email, role } = this.invite.getRawValue();
      const member = await this.workspace.invite(email, role);
      this.invite.reset();
      this.toast.info(`${member.name} added as ${member.role}`);
    } catch (err) {
      this.inviteError.set(errorMessage(err));
    } finally {
      this.inviting.set(false);
    }
  }

  protected async changeRole(member: Member, role: string): Promise<void> {
    try {
      await this.workspace.changeRole(member.id, role as Role);
      if (this.isMe(member)) await this.workspace.loadProjects();
    } catch (err) {
      this.toast.error(errorMessage(err));
    }
  }

  protected async remove(member: Member): Promise<void> {
    this.removing.set(null);
    try {
      await this.workspace.removeMember(member.id);
      this.tasks.unassign(member.id);
      this.toast.info(`${member.name} removed`);
      if (this.isMe(member)) await this.workspace.loadProjects();
    } catch (err) {
      this.toast.error(errorMessage(err));
    }
  }

  private isMe(member: Member): boolean {
    return member.id === this.auth.user()?.id;
  }
}
