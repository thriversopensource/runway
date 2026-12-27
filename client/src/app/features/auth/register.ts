import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { AuthLayout } from './auth-layout';

@Component({
  selector: 'app-register',
  imports: [AuthLayout, ReactiveFormsModule, RouterLink],
  template: `
    <app-auth-layout heading="Create your account" subheading="Then create a workspace or join your team's">
      <form [formGroup]="form" (ngSubmit)="submit()">
        @if (error(); as message) {
          <div class="form-error" role="alert">{{ message }}</div>
        }
        <div class="field">
          <label for="name">Full Name</label>
          <input id="name" class="input" autocomplete="name" maxlength="80" formControlName="name" />
          @if (form.controls.name.touched && form.controls.name.invalid) {
            <div class="error-text">Enter your name.</div>
          }
        </div>
        <div class="field">
          <label for="email">Work Email</label>
          <input id="email" class="input" type="email" autocomplete="email" formControlName="email" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <div class="error-text">Enter a valid email address.</div>
          }
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" class="input" type="password" autocomplete="new-password" formControlName="password" />
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <div class="error-text">Use 8 to 72 characters.</div>
          }
        </div>
        <button class="btn btn-primary submit" type="submit" [disabled]="busy()">
          {{ busy() ? 'Creating account…' : 'Create Account' }}
        </button>
      </form>
      <p class="muted switch">Already have an account? <a routerLink="/login">Sign in</a></p>
    </app-auth-layout>
  `,
  styleUrl: './auth-form.css',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
  });

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const { name, email, password } = this.form.getRawValue();
      await this.auth.register(name, email, password);
      await this.router.navigateByUrl('/board');
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }
}
