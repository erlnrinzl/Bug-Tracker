import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  template: `
<div class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
  <!-- Background pattern -->
  <div class="absolute inset-0 overflow-hidden pointer-events-none">
    <div class="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
    <div class="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl"></div>
  </div>

  <div class="relative w-full max-w-md">
    <!-- Card -->
    <div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">
      <!-- Header -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-500/30">
          <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-white">BugTracker</h1>
        <p class="text-blue-200/70 text-sm mt-1">Sign in to your workspace</p>
      </div>

      <!-- Error -->
      <div *ngIf="error" class="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-sm flex items-center gap-2">
        <svg class="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
        {{error}}
      </div>

      <!-- Form -->
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <div class="form-group">
          <label class="block text-sm font-medium text-blue-200/80 mb-1">Email address</label>
          <input type="email" formControlName="email" class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5
                 text-white placeholder-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                 placeholder="you@company.com" autocomplete="email" />
        </div>
        <div class="form-group">
          <label class="block text-sm font-medium text-blue-200/80 mb-1">Password</label>
          <div class="relative">
            <input [type]="showPw ? 'text' : 'password'" formControlName="password"
                   class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 pr-10
                          text-white placeholder-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                   placeholder="••••••••" autocomplete="current-password" />
            <button type="button" (click)="showPw = !showPw"
                    class="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors">
              <svg *ngIf="!showPw" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <svg *ngIf="showPw" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            </button>
          </div>
        </div>

        <button type="submit" [disabled]="loading || form.invalid"
                class="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-lg
                       transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
                       focus:ring-offset-transparent disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2">
          <svg *ngIf="loading" class="spinner w-4 h-4" viewBox="0 0 24 24"></svg>
          {{loading ? 'Signing in...' : 'Sign in'}}
        </button>
      </form>

      <!-- Demo accounts -->
      <div class="mt-6 pt-5 border-t border-white/10">
        <p class="text-xs text-white/40 text-center mb-3">Demo accounts</p>
        <div class="grid grid-cols-2 gap-2">
          <button *ngFor="let demo of demoAccounts" (click)="fillDemo(demo)"
                  class="text-xs px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60
                         hover:text-white/90 border border-white/5 transition-all text-left">
            <span class="font-medium">{{demo.label}}</span>
          </button>
        </div>
      </div>

      <p class="text-center text-white/40 text-sm mt-5">
        Don't have an account?
        <a routerLink="/auth/register" class="text-blue-400 hover:text-blue-300 font-medium ml-1">Register</a>
      </p>
    </div>
  </div>
</div>
  `
})
export class LoginComponent {
  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });
  loading = false;
  error = '';
  showPw = false;

  demoAccounts = [
    { label: 'Admin', email: 'admin@bugtracker.com', password: 'Admin@123' },
    { label: 'Triage Eng.', email: 'triage@bugtracker.com', password: 'Triage@123' },
    { label: 'Developer', email: 'dev@bugtracker.com', password: 'Dev@123' },
    { label: 'QA Engineer', email: 'qa@bugtracker.com', password: 'QA@123' },
    { label: 'Reporter', email: 'reporter@bugtracker.com', password: 'Reporter@123' },
    { label: 'Proj. Manager', email: 'pm@bugtracker.com', password: 'PM@123' },
  ];

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  fillDemo(d: any): void {
    this.form.setValue({ email: d.email, password: d.password });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const { email, password } = this.form.value;
    this.auth.login(email!, password!).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => { this.error = 'Invalid email or password'; this.loading = false; }
    });
  }
}
