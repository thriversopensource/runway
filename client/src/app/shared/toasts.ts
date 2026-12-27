import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-toasts',
  template: `
    @for (toast of toasts.toasts(); track toast.id) {
      <div class="toast" [class.toast-error]="toast.kind === 'error'" animate.enter="fade-in" animate.leave="fade-out">
        <span>{{ toast.message }}</span>
        <button type="button" aria-label="Dismiss" (click)="toasts.dismiss(toast.id)">✕</button>
      </div>
    }
  `,
  host: { role: 'status', 'aria-live': 'polite' },
  styles: `
    :host {
      position: fixed; right: 20px; bottom: 20px; z-index: 100;
      display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
    }
    .toast {
      display: flex; align-items: center; gap: 12px; max-width: 400px; padding: 10px 14px;
      border-radius: var(--radius-md); font-size: 13px; font-weight: 500; box-shadow: var(--shadow-modal);
      background: var(--rwy-midnight); color: var(--rwy-ivory); border: 1px solid var(--code-border);
    }
    .toast-error { background: var(--bg-surface); color: var(--p0-fg); border-color: var(--p0-border); }
    button { opacity: 0.7; font-size: 12px; }
    button:hover { opacity: 1; }
  `,
})
export class Toasts {
  protected readonly toasts = inject(ToastService);
}
