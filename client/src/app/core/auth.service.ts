import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { ApiService, type Session } from './api.service';
import type { User } from './models';
import { storage } from './storage';

const TOKEN_KEY = 'runway.token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();

  private _token = storage.get(TOKEN_KEY);
  get token(): string | null {
    return this._token;
  }

  async login(email: string, password: string): Promise<void> {
    this.start(await this.api.login({ email, password }));
  }

  async register(name: string, email: string, password: string): Promise<void> {
    this.start(await this.api.register({ name, email, password }));
  }

  /** Resolves the signed-in user from a saved token. Returns null when signed out. */
  async restore(): Promise<User | null> {
    if (this._user() || !this._token) return this._user();
    try {
      this._user.set(await this.api.me());
    } catch (err) {
      // Keep the token if the server was merely unreachable.
      if (err instanceof HttpErrorResponse && err.status === 401) this.clear();
    }
    return this._user();
  }

  /** Reloads the page so no workspace data from this account stays in memory. */
  logout(): void {
    this.clear();
    window.location.assign('/login');
  }

  private start({ token, user }: Session): void {
    this._token = token;
    storage.set(TOKEN_KEY, token);
    this._user.set(user);
  }

  private clear(): void {
    this._token = null;
    storage.remove(TOKEN_KEY);
    this._user.set(null);
  }
}
