import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BugService } from '../../core/services/bug.service';
import { AuthService } from '../../core/services/auth.service';
import { BugDetail, BugStatus, Severity, Priority, User, UpdateBugDto } from '../../core/models';

@Component({
  selector: 'app-bug-detail',
  template: `
<app-layout>
  <div *ngIf="loading" class="flex justify-center py-16"><div class="spinner w-8 h-8"></div></div>

  <div *ngIf="!loading && bug" class="max-w-6xl mx-auto">
    <!-- Breadcrumb -->
    <div class="flex items-center gap-2 text-sm text-gray-500 mb-4">
      <a routerLink="/bugs" class="hover:text-blue-600">Bugs</a>
      <span>›</span>
      <span class="text-gray-900 font-medium">#{{bug.id}}</span>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Main content -->
      <div class="lg:col-span-2 space-y-5">
        <!-- Header -->
        <div class="card">
          <div class="card-body">
            <div class="flex items-start justify-between gap-4">
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-2 flex-wrap">
                  <span [class]="getStatusClass(bug.status)">{{bug.status}}</span>
                  <span *ngIf="bug.severity" [class]="getSeverityClass(bug.severity)">{{bug.severity}}</span>
                  <span *ngIf="bug.priority" [class]="getPriorityClass(bug.priority)">{{bug.priority}}</span>
                </div>
                <h1 class="text-xl font-bold text-gray-900 leading-tight">{{bug.title}}</h1>
                <div class="flex items-center gap-3 mt-2 text-xs text-gray-500">
                  <span>Reported by <strong>{{bug.reporter?.fullName}}</strong></span>
                  <span>·</span>
                  <span>{{bug.createdAt | date:'MMM d, y h:mm a'}}</span>
                  <span *ngIf="bug.version">· v{{bug.version}}</span>
                </div>
              </div>
              <div class="flex items-center gap-2 flex-shrink-0">
                <a [routerLink]="['/bugs', bug.id, 'edit']" *ngIf="canEdit" class="btn-secondary btn-sm">Edit</a>
                <button (click)="confirmDelete()" *ngIf="canDelete" class="btn-danger btn-sm">Delete</button>
              </div>
            </div>
          </div>
        </div>

        <!-- Description -->
        <div class="card">
          <div class="card-header"><h3 class="section-title text-sm">Description</h3></div>
          <div class="card-body">
            <p class="text-sm text-gray-700 whitespace-pre-wrap">{{bug.description}}</p>
          </div>
        </div>

        <!-- Steps / Expected / Actual -->
        <div class="card" *ngIf="bug.stepsToReproduce || bug.expectedBehavior || bug.actualBehavior">
          <div class="card-header"><h3 class="section-title text-sm">Reproduction Details</h3></div>
          <div class="card-body space-y-4">
            <div *ngIf="bug.stepsToReproduce">
              <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Steps to Reproduce</p>
              <pre class="text-sm text-gray-700 whitespace-pre-wrap font-sans bg-gray-50 rounded-lg p-3">{{bug.stepsToReproduce}}</pre>
            </div>
            <div *ngIf="bug.expectedBehavior">
              <p class="text-xs font-semibold text-emerald-600 uppercase tracking-wide mb-1">Expected Behavior</p>
              <p class="text-sm text-gray-700 bg-emerald-50 rounded-lg p-3 border border-emerald-100">{{bug.expectedBehavior}}</p>
            </div>
            <div *ngIf="bug.actualBehavior">
              <p class="text-xs font-semibold text-red-600 uppercase tracking-wide mb-1">Actual Behavior</p>
              <p class="text-sm text-gray-700 bg-red-50 rounded-lg p-3 border border-red-100">{{bug.actualBehavior}}</p>
            </div>
          </div>
        </div>

        <!-- Environment -->
        <div class="card" *ngIf="bug.environment">
          <div class="card-header"><h3 class="section-title text-sm">Environment</h3></div>
          <div class="card-body">
            <pre class="text-sm text-gray-700 font-mono bg-gray-900 text-green-300 rounded-lg p-3 text-xs">{{bug.environment}}</pre>
          </div>
        </div>

        <!-- Attachments -->
        <div class="card" *ngIf="bug.attachments?.length">
          <div class="card-header"><h3 class="section-title text-sm">Attachments ({{bug.attachments.length}})</h3></div>
          <div class="card-body">
            <div class="grid grid-cols-2 gap-3">
              <div *ngFor="let a of bug.attachments" class="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <svg class="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-xs font-medium text-gray-900 truncate">{{a.fileName}}</p>
                  <p class="text-xs text-gray-400">{{formatBytes(a.fileSize)}}</p>
                </div>
              </div>
            </div>

            <!-- Upload -->
            <div class="mt-3 pt-3 border-t border-gray-100">
              <label class="flex items-center gap-2 cursor-pointer btn-secondary btn-sm w-fit">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Upload file
                <input type="file" class="hidden" (change)="onFileUpload($event)" />
              </label>
            </div>
          </div>
        </div>

        <!-- Upload if no attachments -->
        <div class="card" *ngIf="!bug.attachments?.length">
          <div class="card-body">
            <label class="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 hover:bg-blue-50/30 transition-all">
              <svg class="w-8 h-8 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p class="text-sm font-medium text-gray-600">Upload screenshots or logs</p>
              <p class="text-xs text-gray-400 mt-1">Any file type accepted</p>
              <input type="file" class="hidden" (change)="onFileUpload($event)" />
            </label>
          </div>
        </div>

        <!-- Comments -->
        <div class="card">
          <div class="card-header">
            <h3 class="section-title text-sm">Comments ({{bug.comments?.length ?? 0}})</h3>
          </div>
          <div class="card-body space-y-4">
            <div *ngFor="let c of bug.comments"
                 class="flex gap-3"
                 [class.bg-amber-50]="c.isInternal"
                 [class.border]="c.isInternal"
                 [class.border-amber-200]="c.isInternal"
                 [class.rounded-lg]="c.isInternal"
                 [class.p-3]="c.isInternal">
              <div class="avatar-sm flex-shrink-0 bg-blue-500">{{c.author?.fullName?.charAt(0)}}</div>
              <div class="flex-1">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-sm font-semibold text-gray-900">{{c.author?.fullName}}</span>
                  <span *ngIf="c.isInternal" class="badge bg-amber-100 text-amber-700 text-xs">Internal</span>
                  <span class="text-xs text-gray-400">{{c.createdAt | date:'MMM d, y h:mm a'}}</span>
                </div>
                <p class="text-sm text-gray-700 whitespace-pre-wrap">{{c.content}}</p>
              </div>
            </div>

            <div *ngIf="!bug.comments?.length" class="text-center py-6 text-gray-400 text-sm">
              No comments yet. Be the first to comment.
            </div>

            <!-- Add comment -->
            <div class="border-t border-gray-100 pt-4">
              <div class="flex gap-3">
                <div [class]="avatarColor" class="avatar-sm flex-shrink-0">{{currentUser?.fullName?.charAt(0)}}</div>
                <div class="flex-1 space-y-2">
                  <textarea [(ngModel)]="newComment" rows="3" placeholder="Add a comment..."
                            class="input resize-none"></textarea>
                  <div class="flex items-center justify-between">
                    <label class="flex items-center gap-2 text-sm text-gray-600 cursor-pointer" *ngIf="canMarkInternal">
                      <input type="checkbox" [(ngModel)]="isInternalComment" class="rounded" />
                      Internal note (team only)
                    </label>
                    <button (click)="addComment()" [disabled]="!newComment.trim() || submittingComment" class="btn-primary btn-sm ml-auto">
                      <svg *ngIf="submittingComment" class="spinner w-3 h-3" viewBox="0 0 24 24"></svg>
                      {{submittingComment ? 'Posting...' : 'Post comment'}}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- History -->
        <div class="card" *ngIf="bug.history?.length">
          <div class="card-header"><h3 class="section-title text-sm">Change History</h3></div>
          <div class="card-body">
            <div class="space-y-2">
              <div *ngFor="let h of bug.history" class="flex items-start gap-3 text-sm">
                <div class="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 flex-shrink-0"></div>
                <div class="flex-1">
                  <span class="font-medium text-gray-700">{{h.changedBy?.fullName}}</span>
                  <span class="text-gray-500"> changed <strong>{{h.fieldChanged}}</strong></span>
                  <span *ngIf="h.oldValue" class="text-gray-400"> from <span class="line-through">{{h.oldValue}}</span></span>
                  <span *ngIf="h.newValue" class="text-gray-700"> to <strong>{{h.newValue}}</strong></span>
                </div>
                <span class="text-xs text-gray-400 flex-shrink-0">{{h.changedAt | date:'MMM d, h:mm a'}}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="space-y-5">
        <!-- Workflow Actions -->
        <div class="card">
          <div class="card-header"><h3 class="section-title text-sm">Actions</h3></div>
          <div class="card-body space-y-2">
            <!-- Triage actions -->
            <ng-container *ngIf="canTriage && bug.status === 'New'">
              <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Triage</p>
              <button (click)="setStatus('Triaged')" class="btn-primary btn-sm w-full justify-center">✓ Mark as Triaged</button>
              <button (click)="setStatus('Invalid')" class="btn-secondary btn-sm w-full justify-center">✗ Mark Invalid</button>
              <button (click)="setStatus('Duplicate')" class="btn-secondary btn-sm w-full justify-center">⊝ Mark Duplicate</button>
            </ng-container>

            <!-- Developer actions -->
            <ng-container *ngIf="isDeveloper && (bug.status === 'Triaged' || bug.status === 'Reopened')">
              <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Development</p>
              <button (click)="setStatus('InProgress')" class="btn-primary btn-sm w-full justify-center">▶ Start Working</button>
            </ng-container>

            <ng-container *ngIf="isDeveloper && bug.status === 'InProgress'">
              <button (click)="setStatus('Fixed')" class="btn-primary btn-sm w-full justify-center bg-emerald-600 hover:bg-emerald-700 justify-center">✓ Mark as Fixed</button>
            </ng-container>

            <!-- QA actions -->
            <ng-container *ngIf="isQA && bug.status === 'Fixed'">
              <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">QA Verification</p>
              <button (click)="setStatus('ReadyForQA')" class="btn-primary btn-sm w-full justify-center">Send to QA Review</button>
            </ng-container>

            <ng-container *ngIf="isQA && bug.status === 'ReadyForQA'">
              <button (click)="setStatus('Closed')" class="btn-primary btn-sm w-full justify-center bg-emerald-600 hover:bg-emerald-700">✓ Approve & Close</button>
              <button (click)="setStatus('Reopened')" class="btn-danger btn-sm w-full justify-center">↺ Reopen Bug</button>
            </ng-container>

            <!-- PM actions -->
            <ng-container *ngIf="isPM">
              <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Management</p>
              <button (click)="setStatus('Closed')" class="btn-secondary btn-sm w-full justify-center">Archive / Close</button>
            </ng-container>

            <div *ngIf="bug.linkedCommit" class="mt-2 p-2 bg-gray-50 rounded-lg">
              <p class="text-xs text-gray-500 mb-1">Linked Commit</p>
              <code class="text-xs font-mono text-blue-600">{{bug.linkedCommit}}</code>
            </div>
          </div>
        </div>

        <!-- Metadata -->
        <div class="card">
          <div class="card-header"><h3 class="section-title text-sm">Details</h3></div>
          <div class="card-body space-y-3">
            <!-- Assignee -->
            <div>
              <p class="label text-xs">Assignee</p>
              <div *ngIf="!editingAssignee">
                <div *ngIf="bug.assignee" class="flex items-center gap-2">
                  <div class="avatar-sm bg-blue-500">{{bug.assignee.fullName.charAt(0)}}</div>
                  <span class="text-sm text-gray-700">{{bug.assignee.fullName}}</span>
                  <button *ngIf="canAssign" (click)="editingAssignee=true" class="btn-ghost btn-sm ml-auto p-1">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </button>
                </div>
                <div *ngIf="!bug.assignee" class="flex items-center justify-between">
                  <span class="text-sm text-gray-400">Unassigned</span>
                  <button *ngIf="canAssign" (click)="loadAssignees(); editingAssignee=true" class="btn-primary btn-sm">Assign</button>
                </div>
              </div>
              <div *ngIf="editingAssignee">
                <select [(ngModel)]="selectedAssigneeId" class="input text-sm">
                  <option [value]="0">Unassigned</option>
                  <option *ngFor="let u of assignableUsers" [value]="u.id">{{u.fullName}} ({{u.role}})</option>
                </select>
                <div class="flex gap-2 mt-1">
                  <button (click)="saveAssignee()" class="btn-primary btn-sm">Save</button>
                  <button (click)="editingAssignee=false" class="btn-secondary btn-sm">Cancel</button>
                </div>
              </div>
            </div>

            <!-- Severity -->
            <div>
              <p class="label text-xs">Severity</p>
              <div *ngIf="!editingSeverity">
                <div class="flex items-center justify-between">
                  <span *ngIf="bug.severity" [class]="getSeverityClass(bug.severity)">{{bug.severity}}</span>
                  <span *ngIf="!bug.severity" class="text-sm text-gray-400">Not set</span>
                  <button *ngIf="canTriage" (click)="editingSeverity=true" class="btn-ghost btn-sm p-1">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </button>
                </div>
              </div>
              <div *ngIf="editingSeverity">
                <select [(ngModel)]="selectedSeverity" class="input text-sm">
                  <option value="">Not set</option>
                  <option *ngFor="let s of severities" [value]="s">{{s}}</option>
                </select>
                <div class="flex gap-2 mt-1">
                  <button (click)="saveSeverity()" class="btn-primary btn-sm">Save</button>
                  <button (click)="editingSeverity=false" class="btn-secondary btn-sm">Cancel</button>
                </div>
              </div>
            </div>

            <!-- Priority -->
            <div>
              <p class="label text-xs">Priority</p>
              <div *ngIf="!editingPriority">
                <div class="flex items-center justify-between">
                  <span *ngIf="bug.priority" [class]="getPriorityClass(bug.priority)">{{bug.priority}}</span>
                  <span *ngIf="!bug.priority" class="text-sm text-gray-400">Not set</span>
                  <button *ngIf="canAssign" (click)="editingPriority=true" class="btn-ghost btn-sm p-1">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </button>
                </div>
              </div>
              <div *ngIf="editingPriority">
                <select [(ngModel)]="selectedPriority" class="input text-sm">
                  <option value="">Not set</option>
                  <option *ngFor="let p of priorities" [value]="p">{{p}}</option>
                </select>
                <div class="flex gap-2 mt-1">
                  <button (click)="savePriority()" class="btn-primary btn-sm">Save</button>
                  <button (click)="editingPriority=false" class="btn-secondary btn-sm">Cancel</button>
                </div>
              </div>
            </div>

            <div class="border-t border-gray-100 pt-3 space-y-2">
              <div class="flex justify-between text-xs">
                <span class="text-gray-500">Reporter</span>
                <span class="font-medium text-gray-700">{{bug.reporter?.fullName}}</span>
              </div>
              <div class="flex justify-between text-xs" *ngIf="bug.version">
                <span class="text-gray-500">Version</span>
                <span class="font-mono text-gray-700">{{bug.version}}</span>
              </div>
              <div class="flex justify-between text-xs">
                <span class="text-gray-500">Created</span>
                <span class="text-gray-700">{{bug.createdAt | date:'MMM d, y'}}</span>
              </div>
              <div class="flex justify-between text-xs">
                <span class="text-gray-500">Updated</span>
                <span class="text-gray-700">{{bug.updatedAt | date:'MMM d, y'}}</span>
              </div>
              <div *ngIf="bug.resolvedAt" class="flex justify-between text-xs">
                <span class="text-gray-500">Resolved</span>
                <span class="text-emerald-600 font-medium">{{bug.resolvedAt | date:'MMM d, y'}}</span>
              </div>
            </div>

            <!-- Tags -->
            <div *ngIf="bug.tags">
              <p class="label text-xs">Tags</p>
              <div class="flex flex-wrap gap-1">
                <span *ngFor="let tag of bug.tags.split(',')" class="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">{{tag.trim()}}</span>
              </div>
            </div>

            <!-- Commit link -->
            <div>
              <p class="label text-xs">Linked Commit</p>
              <div *ngIf="!editingCommit">
                <div class="flex items-center justify-between">
                  <code *ngIf="bug.linkedCommit" class="text-xs font-mono text-blue-600">{{bug.linkedCommit}}</code>
                  <span *ngIf="!bug.linkedCommit" class="text-xs text-gray-400">None</span>
                  <button *ngIf="isDeveloper" (click)="editingCommit=true" class="btn-ghost btn-sm p-1">
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </button>
                </div>
              </div>
              <div *ngIf="editingCommit">
                <input type="text" [(ngModel)]="commitLink" placeholder="e.g. abc1234 or PR link" class="input text-sm" />
                <div class="flex gap-2 mt-1">
                  <button (click)="saveCommit()" class="btn-primary btn-sm">Save</button>
                  <button (click)="editingCommit=false" class="btn-secondary btn-sm">Cancel</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div *ngIf="!loading && !bug" class="empty-state">
    <p class="text-gray-500 font-medium">Bug not found</p>
    <a routerLink="/bugs" class="btn-primary btn-sm mt-4">Back to bugs</a>
  </div>
</app-layout>
  `
})
export class BugDetailComponent implements OnInit {
  bug: BugDetail | null = null;
  loading = true;
  newComment = '';
  isInternalComment = false;
  submittingComment = false;

  editingAssignee = false;
  editingSeverity = false;
  editingPriority = false;
  editingCommit = false;

  selectedAssigneeId: number = 0;
  selectedSeverity: string = '';
  selectedPriority: string = '';
  commitLink: string = '';
  assignableUsers: User[] = [];

  severities = Object.values(Severity);
  priorities = Object.values(Priority);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bugService: BugService,
    public auth: AuthService
  ) {}

  get currentUser() { return this.auth.currentUser; }
  get canEdit(): boolean { return this.auth.hasRole('Admin', 'TriageEngineer', 'Developer') || this.bug?.reporter?.id === this.currentUser?.id; }
  get canDelete(): boolean { return this.auth.hasRole('Admin') || this.bug?.reporter?.id === this.currentUser?.id; }
  get canTriage(): boolean { return this.auth.hasRole('Admin', 'TriageEngineer', 'ProjectManager'); }
  get canAssign(): boolean { return this.auth.hasRole('Admin', 'TriageEngineer', 'ProjectManager'); }
  get isDeveloper(): boolean { return this.auth.hasRole('Admin', 'Developer'); }
  get isQA(): boolean { return this.auth.hasRole('Admin', 'QA'); }
  get isPM(): boolean { return this.auth.hasRole('Admin', 'ProjectManager'); }
  get canMarkInternal(): boolean { return !this.auth.hasRole('Reporter'); }

  get avatarColor(): string {
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-orange-500'];
    return colors[(this.currentUser?.id ?? 0) % colors.length];
  }

  ngOnInit(): void {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.bugService.getBug(id).subscribe({
      next: b => { this.bug = b; this.loading = false; this.commitLink = b.linkedCommit ?? ''; },
      error: () => { this.loading = false; }
    });
  }

  loadAssignees(): void {
    this.bugService.getAssignableUsers().subscribe(u => this.assignableUsers = u);
  }

  setStatus(status: string): void {
    this.bugService.updateBug(this.bug!.id, { status: status as BugStatus }).subscribe(updated => {
      this.bug!.status = updated.status;
      this.bug!.resolvedAt = updated.resolvedAt;
    });
  }

  saveAssignee(): void {
    const dto: UpdateBugDto = { assigneeId: this.selectedAssigneeId };
    this.bugService.updateBug(this.bug!.id, dto).subscribe(() => {
      this.editingAssignee = false;
      this.reload();
    });
  }

  saveSeverity(): void {
    this.bugService.updateBug(this.bug!.id, { severity: this.selectedSeverity as Severity || undefined }).subscribe(u => {
      this.bug!.severity = u.severity;
      this.editingSeverity = false;
    });
  }

  savePriority(): void {
    this.bugService.updateBug(this.bug!.id, { priority: this.selectedPriority as Priority || undefined }).subscribe(u => {
      this.bug!.priority = u.priority;
      this.editingPriority = false;
    });
  }

  saveCommit(): void {
    this.bugService.updateBug(this.bug!.id, { linkedCommit: this.commitLink }).subscribe(u => {
      this.bug!.linkedCommit = u.linkedCommit;
      this.editingCommit = false;
    });
  }

  addComment(): void {
    if (!this.newComment.trim()) return;
    this.submittingComment = true;
    this.bugService.addComment(this.bug!.id, this.newComment, this.isInternalComment).subscribe(c => {
      this.bug!.comments = [...(this.bug!.comments || []), c];
      this.newComment = '';
      this.isInternalComment = false;
      this.submittingComment = false;
    });
  }

  onFileUpload(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.bugService.uploadAttachment(this.bug!.id, file).subscribe(att => {
      this.bug!.attachments = [...(this.bug!.attachments || []), att];
    });
  }

  confirmDelete(): void {
    if (confirm('Are you sure you want to delete this bug?')) {
      this.bugService.deleteBug(this.bug!.id).subscribe(() => this.router.navigate(['/bugs']));
    }
  }

  formatBytes(b: number): string {
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / (1024 * 1024)).toFixed(1) + ' MB';
  }

  private reload(): void {
    this.bugService.getBug(this.bug!.id).subscribe(b => this.bug = b);
  }

  getStatusClass(s: string): string { const m: Record<string, string> = { New: 'status-new', Triaged: 'status-triaged', InProgress: 'status-inprogress', Fixed: 'status-fixed', ReadyForQA: 'status-readyforqa', Reopened: 'status-reopened', Closed: 'status-closed', Duplicate: 'status-duplicate', Invalid: 'status-invalid' }; return m[s] ?? 'badge bg-gray-100 text-gray-600'; }
  getSeverityClass(s: string): string { const m: Record<string, string> = { Critical: 'severity-critical', Major: 'severity-major', Minor: 'severity-minor', Trivial: 'severity-trivial' }; return m[s] ?? 'badge'; }
  getPriorityClass(p: string): string { const m: Record<string, string> = { Urgent: 'priority-urgent', High: 'priority-high', Medium: 'priority-medium', Low: 'priority-low' }; return m[p] ?? 'badge'; }
}
