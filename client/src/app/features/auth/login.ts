import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { AuthLayout } from './auth-layout';

@Component({
  selector: 'app-login',
  imports: [AuthLayout, ReactiveFormsModule, RouterLink],
  template: `
    <app-auth-layout heading="Welcome back" subheading="Sign in to your engineering workspace">
      <form [formGroup]="form" (ngSubmit)="submit()">
        @if (error(); as message) {
          <div class="form-error" role="alert">{{ message }}</div>
        }
        <div class="field">
          <label for="email">Work Email</label>
          <input id="email" class="input" type="email" autocomplete="email" formControlName="email" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <div class="error-text">Enter a valid email address.</div>
          }
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" class="input" type="password" autocomplete="current-password" formControlName="password" />
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <div class="error-text">Enter your password.</div>
          }
        </div>
        <button class="btn btn-primary submit" type="submit" [disabled]="busy()">
          {{ busy() ? 'Signing in…' : 'Sign In to Workspace' }}
        </button>
      </form>
      <p class="muted switch">New team? <a routerLink="/register">Create an account</a></p>
    </app-auth-layout>
  `,
  styleUrl: './auth-form.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login(email, password);
      await this.router.navigateByUrl('/board');
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }
}
