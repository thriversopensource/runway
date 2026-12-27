import { CdkTrapFocus } from '@angular/cdk/a11y';
import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { errorMessage } from '../../core/api.service';
import { ToastService } from '../../core/toast.service';
import { UiStore } from '../../core/ui.store';
import { WorkspaceStore } from '../../core/workspace.store';

@Component({
  selector: 'app-workspace-modal',
  imports: [CdkTrapFocus, ReactiveFormsModule],
  template: `
    <div class="modal-backdrop fade-in">
      <form
        class="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="workspace-title"
        cdkTrapFocus
        cdkTrapFocusAutoCapture
        [formGroup]="form"
        (ngSubmit)="submit()"
      >
        <div class="modal-header">
          <h2 class="modal-title" id="workspace-title">Create Workspace</h2>
          <button type="button" class="btn btn-ghost btn-sm" aria-label="Close" (click)="close()">✕</button>
        </div>
        <div class="modal-body">
          @if (error(); as message) {
            <div class="form-error" role="alert">{{ message }}</div>
          }
          <div class="field">
            <label for="workspace-name">Name</label>
            <input
              id="workspace-name"
              class="input"
              maxlength="60"
              cdkFocusInitial
              formControlName="name"
              placeholder="e.g., Mobile App"
            />
            @if (form.controls.name.touched && form.controls.name.invalid) {
              <div class="error-text">Enter a workspace name.</div>
            }
          </div>
          <div class="field">
            <label for="workspace-key">Key</label>
            <input id="workspace-key" class="input key" maxlength="5" formControlName="key" placeholder="MOB" />
            @if (form.controls.key.touched && form.controls.key.invalid) {
              <div class="error-text">Use 2–5 letters or digits, starting with a letter.</div>
            } @else {
              <p class="muted hint">Prefixes every ticket, e.g. {{ (form.controls.key.value || 'MOB').toUpperCase() }}-101.</p>
            }
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" (click)="close()">Cancel</button>
          <button type="submit" class="btn btn-primary" [disabled]="busy()">Create Workspace</button>
        </div>
      </form>
    </div>
  `,
  styles: `
    .modal-card { width: min(440px, 100%); }
    .key { font-family: var(--font-mono); text-transform: uppercase; }
    .key::placeholder { text-transform: none; }
    .hint { font-size: 12px; margin-top: 5px; }
  `,
})
export class WorkspaceModal {
  private readonly toast = inject(ToastService);
  private readonly ui = inject(UiStore);
  private readonly workspace = inject(WorkspaceStore);

  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    key: ['', [Validators.required, Validators.pattern(/^[A-Za-z][A-Za-z0-9]{1,4}$/)]],
  });

  protected close(): void {
    this.ui.workspaceFormOpen.set(false);
  }

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const { name, key } = this.form.getRawValue();
      const project = await this.workspace.create(name, key);
      this.toast.info(`${project.name} created`);
      this.close();
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }
}
