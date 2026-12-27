import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, inject, input, type OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { errorMessage } from '../../core/api.service';
import { PRIORITIES, STATUSES, type Label, type Priority, type Status } from '../../core/models';
import { TaskStore } from '../../core/task.store';
import { ToastService } from '../../core/toast.service';
import { UiStore } from '../../core/ui.store';
import { WorkspaceStore } from '../../core/workspace.store';
import { LabelPicker } from '../../shared/label-picker';

@Component({
  selector: 'app-create-task-modal',
  imports: [CdkTrapFocus, LabelPicker, ReactiveFormsModule],
  template: `
    <div class="modal-backdrop fade-in">
      <form
        class="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-title"
        cdkTrapFocus
        cdkTrapFocusAutoCapture
        [formGroup]="form"
        (ngSubmit)="submit()"
      >
        <div class="modal-header">
          <h2 class="modal-title" id="create-title">Create New Task</h2>
          <button type="button" class="btn btn-ghost btn-sm" aria-label="Close" (click)="close()">✕</button>
        </div>
        <div class="modal-body">
          @if (error(); as message) {
            <div class="form-error" role="alert">{{ message }}</div>
          }
          <div class="field">
            <label for="new-title">Task Title</label>
            <input
              id="new-title"
              class="input"
              maxlength="200"
              cdkFocusInitial
              formControlName="title"
              placeholder="e.g., Fix JWT refresh race condition on concurrent requests"
            />
            @if (form.controls.title.touched && form.controls.title.invalid) {
              <div class="error-text">Enter a title.</div>
            }
          </div>
          <div class="row-2">
            <div class="field">
              <label for="new-status">Status</label>
              <select id="new-status" class="select" formControlName="status">
                @for (option of statuses; track option.id) {
                  <option [value]="option.id">{{ option.label }}</option>
                }
              </select>
            </div>
            <div class="field">
              <label for="new-priority">Priority</label>
              <select id="new-priority" class="select" formControlName="priority">
                @for (option of priorities; track option.id) {
                  <option [value]="option.id">{{ option.label }}</option>
                }
              </select>
            </div>
          </div>
          <div class="row-2">
            <div class="field">
              <label for="new-assignee">Assignee</label>
              <select id="new-assignee" class="select" formControlName="assigneeId">
                <option value="">Unassigned</option>
                @for (member of workspace.members(); track member.id) {
                  <option [value]="member.id">{{ member.name }}</option>
                }
              </select>
            </div>
            <div class="field">
              <label for="new-due">Due Date</label>
              <input id="new-due" class="input" type="date" min="2000-01-01" formControlName="dueDate" />
            </div>
          </div>
          <div class="field">
            <label>Labels</label>
            <app-label-picker [selected]="labels()" (selectedChange)="labels.set($event)" />
          </div>
          <div class="field">
            <label for="new-description">Markdown Description (supports \`\`\`code blocks\`\`\`)</label>
            <textarea
              id="new-description"
              class="textarea"
              maxlength="50000"
              formControlName="description"
              [placeholder]="descriptionHint"
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" (click)="close()">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="busy()">
            {{ busy() ? 'Creating…' : 'Create Task' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .row-2 .input, .row-2 .select { height: 38px; }
    .modal-card { max-height: calc(100vh - 40px); overflow-y: auto; }
  `,
})
export class CreateTaskModal implements OnInit {
  readonly initialStatus = input.required<Status>();

  protected readonly workspace = inject(WorkspaceStore);
  private readonly store = inject(TaskStore);
  private readonly toast = inject(ToastService);
  private readonly ui = inject(UiStore);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly statuses = STATUSES;
  protected readonly priorities = PRIORITIES;
  protected readonly descriptionHint =
    '### Context\nDescribe acceptance criteria or paste stack trace...\n\n```ts\nconst role = req.user.workspaceRole;\n```';
  protected readonly labels = signal<Label[]>([]);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.pattern(/\S/)]],
    status: this.fb.control<Status>('todo'),
    priority: this.fb.control<Priority>('P2'),
    assigneeId: '',
    dueDate: '',
    description: '',
  });

  ngOnInit(): void {
    this.form.controls.status.setValue(this.initialStatus());
  }

  protected close(): void {
    this.ui.createStatus.set(null);
  }

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const { assigneeId, dueDate, ...rest } = this.form.getRawValue();
      const task = await this.store.create({
        ...rest,
        labels: this.labels(),
        assigneeId: assigneeId || null,
        dueDate: dueDate || null,
      });
      this.toast.info(`${task.ticketKey} created`);
      this.close();
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }
}
