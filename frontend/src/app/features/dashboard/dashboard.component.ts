import { Component, OnInit } from '@angular/core';
import { BugService } from '../../core/services/bug.service';
import { AuthService } from '../../core/services/auth.service';
import { Bug, BugStatus, DashboardStats, Severity, Priority, UserRole } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  template: `
<app-layout>
  <div *ngIf="loading" class="flex items-center justify-center h-64">
    <div class="spinner w-8 h-8"></div>
  </div>

  <div *ngIf="!loading && stats" class="space-y-6 animate-fade-in">
    <!-- Welcome banner -->
    <div class="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white relative overflow-hidden">
      <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
      <div class="relative">
        <h2 class="text-xl font-bold">Welcome back, {{currentUser?.fullName?.split(' ')[0]}} 👋</h2>
        <p class="text-blue-100 text-sm mt-1">
          You have <strong>{{stats.myAssignedBugs}}</strong> bugs assigned to you
          and <strong class="text-red-300">{{stats.criticalBugs}}</strong> critical issues open.
        </p>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <div class="card p-4 col-span-1">
        <p class="text-xs text-gray-500 font-medium uppercase tracking-wide">Total Bugs</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">{{stats.totalBugs}}</p>
        <div class="w-full h-1 bg-gray-100 rounded-full mt-3">
          <div class="h-1 bg-blue-500 rounded-full" style="width:100%"></div>
        </div>
      </div>
      <div class="card p-4 col-span-1">
        <p class="text-xs text-gray-500 font-medium uppercase tracking-wide">Open</p>
        <p class="text-3xl font-bold text-blue-600 mt-1">{{stats.openBugs}}</p>
        <div class="w-full h-1 bg-gray-100 rounded-full mt-3">
          <div class="h-1 bg-blue-500 rounded-full" [style.width]="pct(stats.openBugs, stats.totalBugs)"></div>
        </div>
      </div>
      <div class="card p-4 col-span-1">
        <p class="text-xs text-gray-500 font-medium uppercase tracking-wide">In Progress</p>
        <p class="text-3xl font-bold text-indigo-600 mt-1">{{stats.inProgressBugs}}</p>
        <div class="w-full h-1 bg-gray-100 rounded-full mt-3">
          <div class="h-1 bg-indigo-500 rounded-full" [style.width]="pct(stats.inProgressBugs, stats.totalBugs)"></div>
        </div>
      </div>
      <div class="card p-4 col-span-1">
        <p class="text-xs text-gray-500 font-medium uppercase tracking-wide">Resolved</p>
        <p class="text-3xl font-bold text-emerald-600 mt-1">{{stats.resolvedBugs}}</p>
        <div class="w-full h-1 bg-gray-100 rounded-full mt-3">
          <div class="h-1 bg-emerald-500 rounded-full" [style.width]="pct(stats.resolvedBugs, stats.totalBugs)"></div>
        </div>
      </div>
      <div class="card p-4 col-span-1 border-red-100">
        <p class="text-xs text-red-500 font-medium uppercase tracking-wide">Critical</p>
        <p class="text-3xl font-bold text-red-600 mt-1">{{stats.criticalBugs}}</p>
        <div class="w-full h-1 bg-red-100 rounded-full mt-3">
          <div class="h-1 bg-red-500 rounded-full" [style.width]="pct(stats.criticalBugs, stats.totalBugs)"></div>
        </div>
      </div>
      <div class="card p-4 col-span-1">
        <p class="text-xs text-gray-500 font-medium uppercase tracking-wide">Avg Fix Time</p>
        <p class="text-3xl font-bold text-gray-900 mt-1">{{stats.averageResolutionHours | number:'1.0-0'}}h</p>
        <div class="w-full h-1 bg-gray-100 rounded-full mt-3">
          <div class="h-1 bg-purple-500 rounded-full" style="width:60%"></div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Status breakdown -->
      <div class="card">
        <div class="card-header">
          <h3 class="section-title text-sm">Status Breakdown</h3>
        </div>
        <div class="card-body space-y-2">
          <div *ngFor="let s of stats.statusBreakdown" class="flex items-center gap-3">
            <span [class]="getStatusClass(s.status)" class="w-24 text-center text-xs">{{s.status}}</span>
            <div class="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div class="h-2 rounded-full transition-all duration-500"
                   [class]="getStatusBarColor(s.status)"
                   [style.width]="pct(s.count, stats.totalBugs)">
              </div>
            </div>
            <span class="text-sm font-semibold text-gray-700 w-8 text-right">{{s.count}}</span>
          </div>
        </div>
      </div>

      <!-- Severity breakdown -->
      <div class="card">
        <div class="card-header">
          <h3 class="section-title text-sm">Severity Distribution</h3>
        </div>
        <div class="card-body">
          <div class="grid grid-cols-2 gap-3">
            <div *ngFor="let s of stats.severityBreakdown"
                 class="rounded-xl p-3 text-center"
                 [class]="getSeverityBg(s.severity)">
              <p class="text-2xl font-bold" [class]="getSeverityText(s.severity)">{{s.count}}</p>
              <p class="text-xs font-medium mt-1" [class]="getSeverityText(s.severity)">{{s.severity}}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick actions -->
      <div class="card">
        <div class="card-header">
          <h3 class="section-title text-sm">Quick Actions</h3>
        </div>
        <div class="card-body space-y-2">
          <a routerLink="/bugs/new" class="flex items-center gap-3 p-3 rounded-lg border border-dashed border-blue-300 hover:bg-blue-50 transition-colors group">
            <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
              <svg class="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <span class="text-sm font-medium text-blue-700">Report New Bug</span>
          </a>
          <a routerLink="/bugs" [queryParams]="{status: 'New'}" class="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group">
            <div class="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-gray-200 transition-colors">
              <svg class="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span class="text-sm font-medium text-gray-700">View New Reports</span>
          </a>
          <a routerLink="/bugs" [queryParams]="{severity: 'Critical'}" class="flex items-center gap-3 p-3 rounded-lg hover:bg-red-50 transition-colors group">
            <div class="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center group-hover:bg-red-200 transition-colors">
              <svg class="w-4 h-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <span class="text-sm font-medium text-red-700">Critical Issues</span>
          </a>
          <a routerLink="/bugs" [queryParams]="{assigneeId: currentUser?.id}" class="flex items-center gap-3 p-3 rounded-lg hover:bg-indigo-50 transition-colors group">
            <div class="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-200 transition-colors">
              <svg class="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <span class="text-sm font-medium text-indigo-700">My Assigned ({{stats.myAssignedBugs}})</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Recent bugs table -->
    <div class="card">
      <div class="card-header">
        <h3 class="section-title text-sm">Recent Bug Reports</h3>
        <a routerLink="/bugs" class="text-sm text-blue-600 hover:text-blue-700 font-medium">View all →</a>
      </div>
      <div class="table-container rounded-none rounded-b-xl border-0 border-t border-gray-100">
        <table class="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Status</th>
              <th>Severity</th>
              <th>Priority</th>
              <th>Assignee</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let bug of stats.recentBugs" class="cursor-pointer" [routerLink]="['/bugs', bug.id]">
              <td class="font-mono text-xs text-gray-500">#{{bug.id}}</td>
              <td class="font-medium text-gray-900 max-w-xs truncate">{{bug.title}}</td>
              <td><span [class]="getStatusClass(bug.status)">{{bug.status}}</span></td>
              <td>
                <span *ngIf="bug.severity" [class]="getSeverityClass(bug.severity)">{{bug.severity}}</span>
                <span *ngIf="!bug.severity" class="text-gray-400 text-xs">—</span>
              </td>
              <td>
                <span *ngIf="bug.priority" [class]="getPriorityClass(bug.priority)">{{bug.priority}}</span>
                <span *ngIf="!bug.priority" class="text-gray-400 text-xs">—</span>
              </td>
              <td>
                <div *ngIf="bug.assignee" class="flex items-center gap-2">
                  <div class="avatar-sm bg-blue-500">{{bug.assignee.fullName.charAt(0)}}</div>
                  <span class="text-xs text-gray-600 truncate max-w-24">{{bug.assignee.fullName.split(' ')[0]}}</span>
                </div>
                <span *ngIf="!bug.assignee" class="text-gray-400 text-xs">Unassigned</span>
              </td>
              <td class="text-xs text-gray-500">{{bug.createdAt | date:'MMM d'}}</td>
            </tr>
          </tbody>
        </table>
        <div *ngIf="!stats.recentBugs.length" class="empty-state py-8">
          <p class="text-gray-400">No bugs reported yet</p>
        </div>
      </div>
    </div>
  </div>
</app-layout>
  `
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  loading = true;

  constructor(private bugService: BugService, public auth: AuthService) {}

  get currentUser() { return this.auth.currentUser; }

  ngOnInit(): void {
    this.bugService.getDashboard().subscribe({
      next: s => { this.stats = s; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  pct(val: number, total: number): string {
    if (!total) return '0%';
    return Math.round((val / total) * 100) + '%';
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      New: 'status-new', Triaged: 'status-triaged', InProgress: 'status-inprogress',
      Fixed: 'status-fixed', ReadyForQA: 'status-readyforqa', Reopened: 'status-reopened',
      Closed: 'status-closed', Duplicate: 'status-duplicate', Invalid: 'status-invalid'
    };
    return map[status] ?? 'badge bg-gray-100 text-gray-600';
  }

  getSeverityClass(s: string): string {
    const m: Record<string, string> = { Critical: 'severity-critical', Major: 'severity-major', Minor: 'severity-minor', Trivial: 'severity-trivial' };
    return m[s] ?? 'badge';
  }

  getPriorityClass(p: string): string {
    const m: Record<string, string> = { Urgent: 'priority-urgent', High: 'priority-high', Medium: 'priority-medium', Low: 'priority-low' };
    return m[p] ?? 'badge';
  }

  getStatusBarColor(status: string): string {
    const map: Record<string, string> = {
      New: 'bg-gray-400', Triaged: 'bg-blue-500', InProgress: 'bg-indigo-500',
      Fixed: 'bg-emerald-500', ReadyForQA: 'bg-cyan-500', Reopened: 'bg-orange-500',
      Closed: 'bg-green-500', Duplicate: 'bg-purple-500', Invalid: 'bg-red-400'
    };
    return map[status] ?? 'bg-gray-400';
  }

  getSeverityBg(s: string): string {
    const m: Record<string, string> = { Critical: 'bg-red-50', Major: 'bg-orange-50', Minor: 'bg-yellow-50', Trivial: 'bg-green-50' };
    return m[s] ?? 'bg-gray-50';
  }

  getSeverityText(s: string): string {
    const m: Record<string, string> = { Critical: 'text-red-700', Major: 'text-orange-700', Minor: 'text-yellow-700', Trivial: 'text-green-700' };
    return m[s] ?? 'text-gray-700';
  }
}
