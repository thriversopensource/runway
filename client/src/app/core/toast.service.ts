import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  kind: 'info' | 'error';
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  info(message: string): void {
    this.show('info', message, 3000);
  }
  error(message: string): void {
    this.show('error', message, 6000);
  }
  dismiss(id: number): void {
    this._toasts.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  private show(kind: Toast['kind'], message: string, ms: number): void {
    const id = this.nextId++;
    this._toasts.update((toasts) => [...toasts.slice(-2), { id, kind, message }]);
    setTimeout(() => this.dismiss(id), ms);
  }
}
