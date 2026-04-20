import { Component, OnInit } from '@angular/core';
import { UserService } from '../../core/services/user.service';
import { AuthService } from '../../core/services/auth.service';
import { User, UserRole } from '../../core/models';

@Component({
  selector: 'app-user-management',
  template: `
<app-layout>
  <div class="space-y-5">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="page-title">User Management</h2>
        <p class="text-sm text-gray-500 mt-1">Manage team members, roles, and access permissions</p>
      </div>
      <button (click)="showInviteModal = true" class="btn-primary">
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
        Add User
      </button>
    </div>

    <!-- Stats strip -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="card p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Total Users</p>
        <p class="text-2xl font-bold text-gray-900 mt-1">{{users.length}}</p>
      </div>
      <div class="card p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Active</p>
        <p class="text-2xl font-bold text-emerald-600 mt-1">{{activeUsers}}</p>
      </div>
      <div class="card p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Developers</p>
        <p class="text-2xl font-bold text-blue-600 mt-1">{{countRole('Developer')}}</p>
      </div>
      <div class="card p-4">
        <p class="text-xs text-gray-500 uppercase tracking-wide">Inactive</p>
        <p class="text-2xl font-bold text-red-500 mt-1">{{users.length - activeUsers}}</p>
      </div>
    </div>

    <!-- Search/filter bar -->
    <div class="card">
      <div class="px-4 py-3 flex flex-wrap items-center gap-3">
        <div class="relative flex-1 min-w-48">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" [(ngModel)]="search" placeholder="Search users..." class="input pl-9 text-sm" />
        </div>
        <select [(ngModel)]="roleFilter" class="input w-44 text-sm">
          <option value="">All Roles</option>
          <option *ngFor="let r of roles" [value]="r.value">{{r.label}}</option>
        </select>
        <select [(ngModel)]="statusFilter" class="input w-32 text-sm">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
    </div>

    <!-- Loading -->
    <div *ngIf="loading" class="flex justify-center py-12"><div class="spinner w-8 h-8"></div></div>

    <!-- User table -->
    <div *ngIf="!loading" class="table-container">
      <table class="table">
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Status</th>
            <th>Member Since</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let user of filteredUsers">
            <td>
              <div class="flex items-center gap-3">
                <div [class]="getAvatarColor(user.id)" class="avatar-md">{{user.fullName.charAt(0)}}</div>
                <div>
                  <p class="font-semibold text-gray-900 text-sm">{{user.fullName}}</p>
                  <p class="text-xs text-gray-500">{{user.email}}</p>
                </div>
              </div>
            </td>
            <td>
              <span [class]="getRoleBadge(user.role)">{{getRoleLabel(user.role)}}</span>
            </td>
            <td>
              <span *ngIf="user.isActive" class="inline-flex items-center gap-1 badge bg-emerald-100 text-emerald-700">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-dot"></span>
                Active
              </span>
              <span *ngIf="!user.isActive" class="badge bg-gray-100 text-gray-500">
                Inactive
              </span>
            </td>
            <td class="text-sm text-gray-500">{{user.createdAt | date:'MMM d, y'}}</td>
            <td>
              <div class="flex items-center gap-1" *ngIf="user.id !== currentUser?.id">
                <!-- Role editor -->
                <div *ngIf="editingUserId !== user.id">
                  <button (click)="startEdit(user)" class="btn-ghost btn-sm text-blue-600 hover:text-blue-700">
                    <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                    Edit
                  </button>
                  <button (click)="toggleActive(user)" [class]="user.isActive ? 'btn-ghost btn-sm text-red-500' : 'btn-ghost btn-sm text-emerald-600'">
                    {{user.isActive ? 'Deactivate' : 'Activate'}}
                  </button>
                </div>
                <div *ngIf="editingUserId === user.id" class="flex items-center gap-2">
                  <select [(ngModel)]="editingRole" class="input text-xs py-1 w-40">
                    <option *ngFor="let r of roles" [value]="r.value">{{r.label}}</option>
                  </select>
                  <button (click)="saveEdit(user)" class="btn-primary btn-sm">Save</button>
                  <button (click)="editingUserId = null" class="btn-secondary btn-sm">Cancel</button>
                </div>
              </div>
              <span *ngIf="user.id === currentUser?.id" class="text-xs text-gray-400 italic">You</span>
            </td>
          </tr>
        </tbody>
      </table>
      <div *ngIf="!filteredUsers.length" class="empty-state py-10">
        <svg class="w-10 h-10 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <p class="text-gray-400 font-medium">No users found</p>
      </div>
    </div>

    <!-- Role permissions reference -->
    <div class="card">
      <div class="card-header">
        <h3 class="section-title text-sm">Role Permissions Reference</h3>
      </div>
      <div class="card-body">
        <div class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="bg-gray-50">
                <th class="px-3 py-2 text-left font-semibold text-gray-600">Permission</th>
                <th class="px-3 py-2 text-center font-semibold text-gray-600" *ngFor="let r of roleColumns">{{r}}</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of permissions; let i = index" [class.bg-gray-50]="i % 2 === 0">
                <td class="px-3 py-2 text-gray-700 font-medium">{{p.name}}</td>
                <td class="px-3 py-2 text-center" *ngFor="let v of p.values">
                  <span *ngIf="v" class="text-emerald-500 text-base">✓</span>
                  <span *ngIf="!v" class="text-gray-200 text-base">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</app-layout>
  `
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  loading = true;
  search = '';
  roleFilter = '';
  statusFilter = '';
  editingUserId: number | null = null;
  editingRole: string = '';
  showInviteModal = false;

  roles = [
    { value: UserRole.Reporter, label: 'Reporter' },
    { value: UserRole.TriageEngineer, label: 'Triage Engineer' },
    { value: UserRole.Developer, label: 'Developer' },
    { value: UserRole.QA, label: 'QA Engineer' },
    { value: UserRole.ProjectManager, label: 'Project Manager' },
    { value: UserRole.Admin, label: 'Admin' },
  ];

  roleColumns = ['Reporter', 'Triage', 'Developer', 'QA', 'PM', 'Admin'];
  permissions = [
    { name: 'Submit bug reports',         values: [true,  true,  true,  true,  true,  true ] },
    { name: 'View all bugs',              values: [true,  true,  true,  true,  true,  true ] },
    { name: 'Triage / validate bugs',     values: [false, true,  false, false, true,  true ] },
    { name: 'Set severity & priority',    values: [false, true,  false, false, true,  true ] },
    { name: 'Assign bugs',                values: [false, true,  false, false, true,  true ] },
    { name: 'Mark duplicate / invalid',   values: [false, true,  false, false, false, true ] },
    { name: 'Update bug status',          values: [false, true,  true,  true,  true,  true ] },
    { name: 'Add internal comments',      values: [false, true,  true,  true,  true,  true ] },
    { name: 'Link commits to tickets',    values: [false, false, true,  false, false, true ] },
    { name: 'Close / reopen bugs',        values: [false, false, false, true,  true,  true ] },
    { name: 'View metrics & reports',     values: [false, false, false, false, true,  true ] },
    { name: 'Manage users & roles',       values: [false, false, false, false, false, true ] },
    { name: 'Configure system settings',  values: [false, false, false, false, false, true ] },
  ];

  constructor(private userService: UserService, public auth: AuthService) {}

  get currentUser() { return this.auth.currentUser; }

  get activeUsers(): number { return this.users.filter(u => u.isActive).length; }

  get filteredUsers(): User[] {
    return this.users.filter(u => {
      const matchSearch = !this.search ||
        u.fullName.toLowerCase().includes(this.search.toLowerCase()) ||
        u.email.toLowerCase().includes(this.search.toLowerCase());
      const matchRole = !this.roleFilter || u.role === this.roleFilter;
      const matchStatus = !this.statusFilter ||
        (this.statusFilter === 'active' ? u.isActive : !u.isActive);
      return matchSearch && matchRole && matchStatus;
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.userService.getUsers().subscribe({
      next: u => { this.users = u; this.loading = false; },
      error: () => this.loading = false
    });
  }

  countRole(role: string): number {
    return this.users.filter(u => u.role === role && u.isActive).length;
  }

  startEdit(user: User): void {
    this.editingUserId = user.id;
    this.editingRole = user.role;
  }

  saveEdit(user: User): void {
    this.userService.updateUser(user.id, { role: this.editingRole as UserRole }).subscribe(updated => {
      const idx = this.users.findIndex(u => u.id === user.id);
      if (idx >= 0) this.users[idx] = updated;
      this.editingUserId = null;
    });
  }

  toggleActive(user: User): void {
    const msg = user.isActive
      ? `Deactivate ${user.fullName}? They will lose access.`
      : `Reactivate ${user.fullName}?`;
    if (!confirm(msg)) return;
    this.userService.updateUser(user.id, { isActive: !user.isActive }).subscribe(updated => {
      const idx = this.users.findIndex(u => u.id === user.id);
      if (idx >= 0) this.users[idx] = updated;
    });
  }

  getRoleLabel(role: string): string {
    const r = this.roles.find(r => r.value === role);
    return r?.label ?? role;
  }

  getRoleBadge(role: string): string {
    const m: Record<string, string> = {
      Admin: 'role-admin', TriageEngineer: 'role-triage', Developer: 'role-developer',
      QA: 'role-qa', ProjectManager: 'role-pm', Reporter: 'role-reporter'
    };
    return m[role] ?? 'badge bg-gray-100 text-gray-600';
  }

  getAvatarColor(id: number): string {
    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-orange-500', 'bg-pink-500', 'bg-teal-500', 'bg-indigo-500'];
    return colors[id % colors.length];
  }
}
