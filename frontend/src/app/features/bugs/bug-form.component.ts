import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BugService } from '../../core/services/bug.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-bug-form',
  template: `
<app-layout>
  <div class="max-w-3xl mx-auto">
    <!-- Breadcrumb -->
    <div class="flex items-center gap-2 text-sm text-gray-500 mb-6">
      <a routerLink="/bugs" class="hover:text-blue-600">Bugs</a>
      <span>›</span>
      <span class="text-gray-900 font-medium">{{isEdit ? 'Edit Bug #' + bugId : 'Report New Bug'}}</span>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="section-title">{{isEdit ? 'Edit Bug Report' : 'Report a New Bug'}}</h2>
          <p class="text-sm text-gray-500 mt-0.5">
            {{isEdit ? 'Update the bug details below.' : 'Fill in as much detail as possible to help the team reproduce and fix the issue.'}}
          </p>
        </div>
      </div>

      <div class="card-body">
        <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-6">

          <!-- Title -->
          <div class="form-group">
            <label class="label">
              Bug Title <span class="text-red-500">*</span>
            </label>
            <input type="text" formControlName="title" class="input"
                   placeholder="Brief, descriptive title of the issue" />
            <p *ngIf="f['title'].touched && f['title'].errors?.['required']" class="text-xs text-red-500 mt-1">Title is required</p>
          </div>

          <!-- Description -->
          <div class="form-group">
            <label class="label">
              Description <span class="text-red-500">*</span>
            </label>
            <textarea formControlName="description" rows="4" class="input resize-none"
                      placeholder="Describe the bug in detail. What were you trying to do? What went wrong?"></textarea>
          </div>

          <!-- Steps to reproduce -->
          <div class="form-group">
            <label class="label">Steps to Reproduce</label>
            <textarea formControlName="stepsToReproduce" rows="5" class="input resize-none font-mono text-sm"
                      placeholder="1. Go to '...'&#10;2. Click on '...'&#10;3. Scroll down to '...'&#10;4. See error"></textarea>
            <p class="text-xs text-gray-400 mt-1">Use numbered steps for clarity</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Expected behavior -->
            <div class="form-group">
              <label class="label">Expected Behavior</label>
              <textarea formControlName="expectedBehavior" rows="3" class="input resize-none"
                        placeholder="What should have happened?"></textarea>
            </div>

            <!-- Actual behavior -->
            <div class="form-group">
              <label class="label">Actual Behavior</label>
              <textarea formControlName="actualBehavior" rows="3" class="input resize-none"
                        placeholder="What actually happened?"></textarea>
            </div>
          </div>

          <!-- Environment -->
          <div class="form-group">
            <label class="label">Environment / System Info</label>
            <textarea formControlName="environment" rows="3" class="input resize-none font-mono text-sm"
                      placeholder="OS: Windows 11&#10;Browser: Chrome 120&#10;App version: 2.1.0&#10;Node: 18.17.0"></textarea>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Version -->
            <div class="form-group">
              <label class="label">Version / Build</label>
              <input type="text" formControlName="version" class="input" placeholder="e.g. 2.1.0, main branch, commit abc123" />
            </div>

            <!-- Tags -->
            <div class="form-group">
              <label class="label">Tags</label>
              <input type="text" formControlName="tags" class="input" placeholder="e.g. login, performance, ui (comma separated)" />
            </div>
          </div>

          <!-- Tips box -->
          <div *ngIf="!isEdit" class="bg-blue-50 border border-blue-100 rounded-xl p-4">
            <div class="flex items-start gap-3">
              <svg class="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p class="text-sm font-semibold text-blue-800">Tips for a great bug report</p>
                <ul class="text-xs text-blue-700 mt-1 space-y-0.5 list-disc ml-3">
                  <li>Include clear, reproducible steps</li>
                  <li>Attach screenshots or screen recordings</li>
                  <li>Include console logs or error messages</li>
                  <li>Test in multiple browsers/environments if possible</li>
                </ul>
              </div>
            </div>
          </div>

          <!-- Error -->
          <div *ngIf="error" class="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
            <svg class="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {{error}}
          </div>

          <!-- Actions -->
          <div class="flex items-center justify-between pt-2 border-t border-gray-100">
            <a routerLink="/bugs" class="btn-secondary">Cancel</a>
            <button type="submit" [disabled]="form.invalid || submitting" class="btn-primary">
              <svg *ngIf="submitting" class="spinner w-4 h-4" viewBox="0 0 24 24"></svg>
              {{submitting ? (isEdit ? 'Saving...' : 'Submitting...') : (isEdit ? 'Save Changes' : 'Submit Bug Report')}}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</app-layout>
  `
})
export class BugFormComponent implements OnInit {
  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(5)]],
    description: ['', Validators.required],
    stepsToReproduce: [''],
    expectedBehavior: [''],
    actualBehavior: [''],
    environment: [''],
    version: [''],
    tags: [''],
  });

  submitting = false;
  error = '';
  isEdit = false;
  bugId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private bugService: BugService,
    private route: ActivatedRoute,
    private router: Router,
    public auth: AuthService
  ) {}

  get f() { return this.form.controls; }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.bugId = +id;
      this.bugService.getBug(this.bugId).subscribe(bug => {
        this.form.patchValue({
          title: bug.title,
          description: bug.description,
          stepsToReproduce: bug.stepsToReproduce ?? '',
          expectedBehavior: bug.expectedBehavior ?? '',
          actualBehavior: bug.actualBehavior ?? '',
          environment: bug.environment ?? '',
          version: bug.version ?? '',
          tags: bug.tags ?? '',
        });
      });
    }
  }

  submit(): void {
    if (this.form.invalid) return;
    this.submitting = true;
    this.error = '';
    const val = this.form.value;

    if (this.isEdit) {
      this.bugService.updateBug(this.bugId!, val).subscribe({
        next: (b) => this.router.navigate(['/bugs', b.id]),
        error: (e) => { this.error = e.error?.message || 'Failed to update bug'; this.submitting = false; }
      });
    } else {
      this.bugService.createBug(val as any).subscribe({
        next: (b) => this.router.navigate(['/bugs', b.id]),
        error: (e) => { this.error = e.error?.message || 'Failed to submit bug'; this.submitting = false; }
      });
    }
  }
}
