import { Component, inject, input } from '@angular/core';
import { ThemeService } from '../../core/theme.service';

/** Split-screen frame shared by sign-in and registration. */
@Component({
  selector: 'app-auth-layout',
  template: `
    <section class="auth-brand">
      <div class="lockup">
        <img src="assets/brand/runway-icon-app-tile-dark.png" alt="" />
        <span>Runway</span>
      </div>
      <div class="pitch">
        <div class="kicker">TASK MANAGEMENT FOR DEV TEAMS</div>
        <p class="headline">Clear visibility from backlog to ship.</p>
        <p class="copy">
          Fast Kanban boards, Markdown with code blocks, workspace RBAC, and instant Cmd+K filtering—built without
          enterprise bloat.
        </p>
      </div>
      <div class="legal">© 2026 Runway Engineering</div>
    </section>
    <main class="auth-form-pane">
      <div class="auth-card">
        <div class="card-head">
          <div>
            <h1>{{ heading() }}</h1>
            <p class="muted">{{ subheading() }}</p>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" aria-label="Toggle light and dark mode" (click)="theme.toggle()">
            {{ theme.theme() === 'dark' ? '☀' : '☾' }}
          </button>
        </div>
        <ng-content />
      </div>
    </main>
  `,
  styles: `
    :host { display: grid; grid-template-columns: 1.05fr 1fr; min-height: 100vh; }
    .auth-brand {
      position: relative; overflow: hidden; padding: 44px 52px;
      display: flex; flex-direction: column; justify-content: space-between;
      background: var(--auth-pane-bg); color: var(--auth-pane-ink);
    }
    .auth-brand::before {
      content: ''; position: absolute; inset: 0; pointer-events: none; background-size: 48px 48px;
      background-image:
        linear-gradient(var(--auth-pane-grid) 1px, transparent 1px),
        linear-gradient(90deg, var(--auth-pane-grid) 1px, transparent 1px);
    }
    .auth-brand > * { position: relative; }
    .lockup { display: flex; align-items: center; gap: 12px; }
    .lockup img { width: 40px; height: 40px; border-radius: 10px; }
    .lockup span { font-family: var(--font-display); font-size: 21px; font-weight: 700; letter-spacing: -0.03em; }
    .pitch { max-width: 440px; }
    .kicker {
      font-family: var(--font-mono); font-size: 11.5px; letter-spacing: 0.14em;
      color: var(--auth-pane-kicker); margin-bottom: 14px;
    }
    .headline {
      font-family: var(--font-display); font-size: 34px; font-weight: 700; line-height: 1.18;
      letter-spacing: -0.03em; margin-bottom: 16px;
    }
    .copy { color: var(--auth-pane-copy); font-size: 15px; line-height: 1.6; }
    .legal { color: var(--auth-pane-muted); font-size: 12px; }
    .auth-form-pane { background: var(--bg-canvas); display: grid; place-items: center; padding: 36px 28px; }
    .auth-card {
      width: min(410px, 100%); padding: 32px; background: var(--bg-surface);
      border: 1px solid var(--border-subtle); border-radius: var(--radius-xl); box-shadow: var(--shadow-modal);
    }
    .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; }
    h1 { font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
    .card-head p { font-size: 13px; margin-top: 3px; }
    @media (max-width: 860px) {
      :host { grid-template-columns: 1fr; }
      .auth-brand { display: none; }
    }
  `,
})
export class AuthLayout {
  readonly heading = input.required<string>();
  readonly subheading = input.required<string>();
  protected readonly theme = inject(ThemeService);
}
