import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BugService } from '../../core/services/bug.service';
import { AuthService } from '../../core/services/auth.service';
import { Bug, BugFilter, BugStatus, Priority, Severity, PagedResult } from '../../core/models';

@Component({
  selector: 'app-bug-list',
  template: `
<app-layout>
  <!-- Filters bar -->
  <div class="card mb-5">
    <div class="px-4 py-3 flex flex-wrap items-center gap-3">
      <!-- Search -->
      <div class="relative flex-1 min-w-48">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" [(ngModel)]="filter.search" (input)="onFilterChange()" placeholder="Search bugs..."
               class="input pl-9 text-sm" />
      </div>

      <!-- Status filter -->
      <select [(ngModel)]="filter.status" (change)="onFilterChange()" class="input w-36 text-sm">
        <option value="">All Statuses</option>
        <option *ngFor="let s of statuses" [value]="s">{{s}}</option>
      </select>

      <!-- Severity filter -->
      <select [(ngModel)]="filter.severity" (change)="onFilterChange()" class="input w-32 text-sm">
        <option value="">All Severity</option>
        <option *ngFor="let s of severities" [value]="s">{{s}}</option>
      </select>

      <!-- Priority filter -->
      <select [(ngModel)]="filter.priority" (change)="onFilterChange()" class="input w-32 text-sm">
        <option value="">All Priority</option>
        <option *ngFor="let p of priorities" [value]="p">{{p}}</option>
      </select>

      <!-- Sort -->
      <select [(ngModel)]="filter.sortBy" (change)="onFilterChange()" class="input w-36 text-sm">
        <option value="CreatedAt">Newest First</option>
        <option value="Priority">By Priority</option>
        <option value="Severity">By Severity</option>
        <option value="Status">By Status</option>
        <option value="Title">By Title</option>
      </select>

      <button (click)="clearFilters()" class="btn-ghost btn-sm text-gray-500">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
        Clear
      </button>

      <div class="ml-auto">
        <a routerLink="/bugs/new" class="btn-primary btn-sm">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Report Bug
        </a>
      </div>
    </div>

    <!-- Active filter chips -->
    <div *ngIf="hasActiveFilters" class="px-4 pb-3 flex flex-wrap gap-2 border-t border-gray-50 pt-3">
      <span class="text-xs text-gray-500 font-medium">Active filters:</span>
      <span *ngIf="filter.status" class="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs">
        Status: {{filter.status}}
        <button (click)="filter.status = undefined; onFilterChange()">×</button>
      </span>
      <span *ngIf="filter.severity" class="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs">
        Severity: {{filter.severity}}
        <button (click)="filter.severity = undefined; onFilterChange()">×</button>
      </span>
      <span *ngIf="filter.priority" class="inline-flex items-center gap-1 px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs">
        Priority: {{filter.priority}}
        <button (click)="filter.priority = undefined; onFilterChange()">×</button>
      </span>
    </div>
  </div>

  <!-- Loading -->
  <div *ngIf="loading" class="flex justify-center py-16">
    <div class="spinner w-8 h-8"></div>
  </div>

  <!-- Results info -->
  <div *ngIf="!loading" class="flex items-center justify-between mb-3">
    <p class="text-sm text-gray-500">
      Showing <strong>{{result?.items?.length ?? 0}}</strong> of <strong>{{result?.totalCount ?? 0}}</strong> bugs
    </p>
    <div class="flex items-center gap-2 text-sm">
      <span class="text-gray-500">Per page:</span>
      <select [(ngModel)]="filter.pageSize" (change)="onFilterChange()" class="input w-16 text-xs py-1">
        <option [value]="10">10</option>
        <option [value]="20">20</option>
        <option [value]="50">50</option>
      </select>
    </div>
  </div>

  <!-- Bug table -->
  <div *ngIf="!loading" class="table-container">
    <table class="table">
      <thead>
        <tr>
          <th class="w-16">ID</th>
          <th>Title</th>
          <th class="w-28">Status</th>
          <th class="w-24">Severity</th>
          <th class="w-24">Priority</th>
          <th class="w-36">Reporter</th>
          <th class="w-36">Assignee</th>
          <th class="w-24">Created</th>
          <th class="w-16">Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let bug of result?.items" class="cursor-pointer hover:bg-blue-50/30 transition-colors"
            [routerLink]="['/bugs', bug.id]">
          <td class="font-mono text-xs text-gray-400 font-medium">#{{bug.id}}</td>
          <td>
            <div class="flex items-start flex-col gap-0.5">
              <span class="font-medium text-gray-900 leading-tight">{{bug.title}}</span>
              <div class="flex items-center gap-2 mt-0.5">
                <span *ngIf="bug.tags" class="text-xs text-gray-400">{{bug.tags}}</span>
                <span *ngIf="bug.commentCount > 0" class="flex items-center gap-0.5 text-xs text-gray-400">
                  <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  {{bug.commentCount}}
                </span>
                <span *ngIf="bug.attachmentCount > 0" class="flex items-center gap-0.5 text-xs text-gray-400">
                  <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                  {{bug.attachmentCount}}
                </span>
              </div>
            </div>
          </td>
          <td><span [class]="getStatusClass(bug.status)" class="whitespace-nowrap">{{bug.status}}</span></td>
          <td>
            <span *ngIf="bug.severity" [class]="getSeverityClass(bug.severity)">{{bug.severity}}</span>
            <span *ngIf="!bug.severity" class="text-gray-300 text-xs">—</span>
          </td>
          <td>
            <span *ngIf="bug.priority" [class]="getPriorityClass(bug.priority)">{{bug.priority}}</span>
            <span *ngIf="!bug.priority" class="text-gray-300 text-xs">—</span>
          </td>
          <td>
            <div *ngIf="bug.reporter" class="flex items-center gap-1.5">
              <div class="avatar-sm bg-gray-400">{{bug.reporter.fullName.charAt(0)}}</div>
              <span class="text-xs text-gray-600 truncate max-w-20">{{bug.reporter.fullName.split(' ')[0]}}</span>
            </div>
          </td>
          <td>
            <div *ngIf="bug.assignee" class="flex items-center gap-1.5">
              <div class="avatar-sm bg-blue-500">{{bug.assignee.fullName.charAt(0)}}</div>
              <span class="text-xs text-gray-600 truncate max-w-20">{{bug.assignee.fullName.split(' ')[0]}}</span>
            </div>
            <span *ngIf="!bug.assignee" class="text-xs text-gray-300">Unassigned</span>
          </td>
          <td class="text-xs text-gray-400 whitespace-nowrap">{{bug.createdAt | date:'MMM d, y'}}</td>
          <td (click)="$event.stopPropagation()">
            <div class="flex items-center gap-1">
              <a [routerLink]="['/bugs', bug.id]" class="btn-ghost btn-sm p-1.5" title="View">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </a>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <!-- Empty state -->
    <div *ngIf="!result?.items?.length" class="empty-state">
      <svg class="w-12 h-12 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414A1 1 0 0120 9.414V19a2 2 0 01-2 2z" />
      </svg>
      <p class="text-gray-500 font-medium">No bugs found</p>
      <p class="text-gray-400 text-sm mt-1">Try adjusting your filters or report a new bug</p>
    </div>
  </div>

  <!-- Pagination -->
  <div *ngIf="result && result.totalPages > 1" class="flex items-center justify-between mt-4">
    <p class="text-sm text-gray-500">Page {{result.page}} of {{result.totalPages}}</p>
    <div class="flex items-center gap-1">
      <button (click)="goToPage(1)" [disabled]="result.page === 1" class="btn-secondary btn-sm px-2">«</button>
      <button (click)="goToPage(result.page - 1)" [disabled]="result.page === 1" class="btn-secondary btn-sm">‹ Prev</button>
      <span *ngFor="let p of pageRange" >
        <button (click)="goToPage(p)" class="btn-sm px-3 rounded-lg"
                [class.btn-primary]="p === result.page"
                [class.btn-secondary]="p !== result.page">{{p}}</button>
      </span>
      <button (click)="goToPage(result.page + 1)" [disabled]="result.page === result.totalPages" class="btn-secondary btn-sm">Next ›</button>
      <button (click)="goToPage(result.totalPages)" [disabled]="result.page === result.totalPages" class="btn-secondary btn-sm px-2">»</button>
    </div>
  </div>
</app-layout>
  `
})
export class BugListComponent implements OnInit {
  result: PagedResult<Bug> | null = null;
  loading = false;
  filter: BugFilter = { page: 1, pageSize: 20, sortBy: 'CreatedAt', sortDesc: true };

  statuses = Object.values(BugStatus);
  severities = Object.values(Severity);
  priorities = Object.values(Priority);

  constructor(private bugService: BugService, private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['status']) this.filter.status = params['status'];
      if (params['severity']) this.filter.severity = params['severity'];
      if (params['priority']) this.filter.priority = params['priority'];
      if (params['assigneeId']) this.filter.assigneeId = +params['assigneeId'];
      this.loadBugs();
    });
  }

  get hasActiveFilters(): boolean {
    return !!(this.filter.status || this.filter.severity || this.filter.priority || this.filter.search);
  }

  get pageRange(): number[] {
    if (!this.result) return [];
    const cur = this.result.page, total = this.result.totalPages;
    const start = Math.max(1, cur - 2), end = Math.min(total, cur + 2);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  loadBugs(): void {
    this.loading = true;
    this.bugService.getBugs(this.filter).subscribe({
      next: r => { this.result = r; this.loading = false; },
      error: () => this.loading = false
    });
  }

  onFilterChange(): void { this.filter.page = 1; this.loadBugs(); }

  clearFilters(): void {
    this.filter = { page: 1, pageSize: 20, sortBy: 'CreatedAt', sortDesc: true };
    this.loadBugs();
  }

  goToPage(page: number): void { this.filter.page = page; this.loadBugs(); }

  getStatusClass(s: string): string {
    const m: Record<string, string> = { New: 'status-new', Triaged: 'status-triaged', InProgress: 'status-inprogress', Fixed: 'status-fixed', ReadyForQA: 'status-readyforqa', Reopened: 'status-reopened', Closed: 'status-closed', Duplicate: 'status-duplicate', Invalid: 'status-invalid' };
    return m[s] ?? 'badge bg-gray-100 text-gray-600';
  }
  getSeverityClass(s: string): string {
    const m: Record<string, string> = { Critical: 'severity-critical', Major: 'severity-major', Minor: 'severity-minor', Trivial: 'severity-trivial' };
    return m[s] ?? 'badge';
  }
  getPriorityClass(p: string): string {
    const m: Record<string, string> = { Urgent: 'priority-urgent', High: 'priority-high', Medium: 'priority-medium', Low: 'priority-low' };
    return m[p] ?? 'badge';
  }
}
