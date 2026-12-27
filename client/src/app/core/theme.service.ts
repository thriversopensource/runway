import { Injectable, signal } from '@angular/core';
import { storage } from './storage';

export type Theme = 'light' | 'dark';
const THEME_KEY = 'runway.theme';

/** index.html sets the initial data-theme before first paint; this service takes over from there. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly _theme = signal<Theme>(
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
  );
  readonly theme = this._theme.asReadonly();

  toggle(): void {
    const next = this._theme() === 'dark' ? 'light' : 'dark';
    this._theme.set(next);
    document.documentElement.setAttribute('data-theme', next);
    storage.set(THEME_KEY, next);
  }
}
