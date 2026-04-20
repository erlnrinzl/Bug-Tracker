import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { User, UserRole } from '../../core/models';

@Component({
  selector: 'app-layout',
  template: `
<div class="flex h-screen bg-gray-50 overflow-hidden">
  <!-- Sidebar -->
  <aside class="w-64 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col" [class.hidden]="isMobile && !sidebarOpen">
    <!-- Logo -->
    <div class="flex items-center gap-2.5 px-5 py-4 border-b border-gray-100">
      <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
        <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <span class="font-bold text-gray-900 text-lg">BugTracker</span>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
      <a routerLink="/dashboard" routerLinkActive="active" class="sidebar-link">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M3 7h18M3 12h18M3 17h18" />
        </svg>
        Dashboard
      </a>

      <a routerLink="/bugs" routerLinkActive="active" class="sidebar-link">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0120 9.414V19a2 2 0 01-2 2z" />
        </svg>
        All Bugs
        <span *ngIf="openCount > 0" class="ml-auto badge bg-blue-600 text-white text-xs">{{openCount}}</span>
      </a>

      <a routerLink="/bugs/new" routerLinkActive="active" class="sidebar-link">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Report Bug
      </a>

      <ng-container *ngIf="canTriage">
        <div class="pt-3 pb-1">
          <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Triage</p>
        </div>
        <a routerLink="/bugs" [queryParams]="{status: 'New'}" class="sidebar-link">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          New Reports
        </a>
      </ng-container>

      <ng-container *ngIf="isDeveloper">
        <div class="pt-3 pb-1">
          <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Development</p>
        </div>
        <a routerLink="/bugs" [queryParams]="{assigneeId: currentUser?.id, status: 'InProgress'}" class="sidebar-link">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          My In-Progress
        </a>
      </ng-container>

      <ng-container *ngIf="isQA">
        <div class="pt-3 pb-1">
          <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">QA</p>
        </div>
        <a routerLink="/bugs" [queryParams]="{status: 'ReadyForQA'}" class="sidebar-link">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Ready for QA
        </a>
      </ng-container>

      <ng-container *ngIf="isPM || isAdmin">
        <div class="pt-3 pb-1">
          <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Management</p>
        </div>
        <a routerLink="/bugs" [queryParams]="{priority: 'Urgent'}" class="sidebar-link">
          <svg class="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          Urgent Bugs
        </a>
      </ng-container>

      <ng-container *ngIf="isAdmin">
        <div class="pt-3 pb-1">
          <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Admin</p>
        </div>
        <a routerLink="/admin/users" routerLinkActive="active" class="sidebar-link">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
          Manage Users
        </a>
      </ng-container>
    </nav>

    <!-- User section -->
    <div class="px-4 py-3 border-t border-gray-100">
      <div class="flex items-center gap-3">
        <div [class]="avatarColor" class="avatar-sm">
          {{currentUser?.fullName?.charAt(0)?.toUpperCase()}}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-gray-900 truncate">{{currentUser?.fullName}}</p>
          <p class="text-xs text-gray-500 truncate">{{getRoleLabel(currentUser?.role)}}</p>
        </div>
        <button (click)="logout()" class="btn-ghost btn-sm p-1.5" title="Logout">
          <svg class="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      </div>
    </div>
  </aside>

  <!-- Main Content -->
  <div class="flex-1 flex flex-col overflow-hidden">
    <!-- Top bar -->
    <header class="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
      <div class="flex items-center gap-4">
        <h1 class="text-base font-semibold text-gray-800">{{pageTitle}}</h1>
      </div>
      <div class="flex items-center gap-3">
        <a routerLink="/bugs/new" class="btn-primary btn-sm">
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          New Bug
        </a>
      </div>
    </header>

    <!-- Page content -->
    <main class="flex-1 overflow-y-auto px-6 py-6">
      <ng-content></ng-content>
    </main>
  </div>
</div>
  `,
})
export class LayoutComponent implements OnInit {
  currentUser: User | null = null;
  sidebarOpen = true;
  isMobile = false;
  pageTitle = 'Dashboard';
  openCount = 0;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.auth.currentUser$.subscribe(u => this.currentUser = u);
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      this.updatePageTitle();
    });
    this.updatePageTitle();
  }

  get canTriage(): boolean { return this.auth.hasRole('TriageEngineer', 'Admin', 'ProjectManager'); }
  get isDeveloper(): boolean { return this.auth.hasRole('Developer', 'Admin'); }
  get isQA(): boolean { return this.auth.hasRole('QA', 'Admin'); }
  get isPM(): boolean { return this.auth.hasRole('ProjectManager', 'Admin'); }
  get isAdmin(): boolean { return this.auth.hasRole('Admin'); }

  get avatarColor(): string {
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-orange-500', 'bg-pink-500', 'bg-teal-500'];
    const idx = (this.currentUser?.id ?? 0) % colors.length;
    return colors[idx];
  }

  logout(): void { this.auth.logout(); }

  getRoleLabel(role?: string): string {
    const map: Record<string, string> = {
      Reporter: 'Reporter', TriageEngineer: 'Triage Engineer',
      Developer: 'Developer', QA: 'QA Engineer',
      ProjectManager: 'Project Manager', Admin: 'Administrator'
    };
    return map[role ?? ''] ?? role ?? '';
  }

  private updatePageTitle(): void {
    const url = this.router.url;
    if (url.includes('/dashboard')) this.pageTitle = 'Dashboard';
    else if (url.includes('/bugs/new')) this.pageTitle = 'Report New Bug';
    else if (url.match(/\/bugs\/\d+/)) this.pageTitle = 'Bug Details';
    else if (url.includes('/bugs')) this.pageTitle = 'Bug Reports';
    else if (url.includes('/admin/users')) this.pageTitle = 'User Management';
    else this.pageTitle = 'BugTracker';
  }
}
