import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserRole } from '../../core/models';

@Component({
  selector: 'app-register',
  template: `
<div class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
  <div class="relative w-full max-w-md">
    <div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8">
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4">
          <svg class="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-white">Create account</h1>
        <p class="text-blue-200/70 text-sm mt-1">Join BugTracker today</p>
      </div>

      <div *ngIf="error" class="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-300 text-sm">
        {{error}}
      </div>

      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-blue-200/80 mb-1">Full name</label>
          <input type="text" formControlName="fullName"
                 class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white
                        placeholder-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                 placeholder="John Smith" />
        </div>
        <div>
          <label class="block text-sm font-medium text-blue-200/80 mb-1">Email address</label>
          <input type="email" formControlName="email"
                 class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white
                        placeholder-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                 placeholder="you@company.com" />
        </div>
        <div>
          <label class="block text-sm font-medium text-blue-200/80 mb-1">Password</label>
          <input type="password" formControlName="password"
                 class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white
                        placeholder-white/30 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                 placeholder="Min. 6 characters" />
        </div>
        <div>
          <label class="block text-sm font-medium text-blue-200/80 mb-1">Role</label>
          <select formControlName="role"
                  class="w-full bg-white/10 border border-white/10 rounded-lg px-3 py-2.5 text-white
                         text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all">
            <option *ngFor="let r of roles" [value]="r.value" class="text-gray-900">{{r.label}}</option>
          </select>
        </div>

        <button type="submit" [disabled]="loading || form.invalid"
                class="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-lg
                       transition-all mt-2 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2">
          <svg *ngIf="loading" class="spinner w-4 h-4" viewBox="0 0 24 24"></svg>
          {{loading ? 'Creating account...' : 'Create account'}}
        </button>
      </form>

      <p class="text-center text-white/40 text-sm mt-5">
        Already have an account?
        <a routerLink="/auth/login" class="text-blue-400 hover:text-blue-300 font-medium ml-1">Sign in</a>
      </p>
    </div>
  </div>
</div>
  `
})
export class RegisterComponent {
  form = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: [UserRole.Reporter]
  });
  loading = false;
  error = '';
  roles = [
    { value: UserRole.Reporter, label: 'Reporter (User/Customer/Tester)' },
    { value: UserRole.Developer, label: 'Developer' },
    { value: UserRole.QA, label: 'QA Engineer' },
    { value: UserRole.TriageEngineer, label: 'Triage Engineer' },
    { value: UserRole.ProjectManager, label: 'Project Manager' },
  ];

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.auth.register(this.form.value).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e) => { this.error = e.error?.message || 'Registration failed'; this.loading = false; }
    });
  }
}
