export enum UserRole {
  Reporter = 'Reporter',
  TriageEngineer = 'TriageEngineer',
  Developer = 'Developer',
  QA = 'QA',
  ProjectManager = 'ProjectManager',
  Admin = 'Admin'
}

export enum BugStatus {
  New = 'New',
  Triaged = 'Triaged',
  InProgress = 'InProgress',
  Fixed = 'Fixed',
  ReadyForQA = 'ReadyForQA',
  Reopened = 'Reopened',
  Closed = 'Closed',
  Duplicate = 'Duplicate',
  Invalid = 'Invalid'
}

export enum Severity {
  Critical = 'Critical',
  Major = 'Major',
  Minor = 'Minor',
  Trivial = 'Trivial'
}

export enum Priority {
  Urgent = 'Urgent',
  High = 'High',
  Medium = 'Medium',
  Low = 'Low'
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl?: string;
  createdAt: string;
}

export interface Bug {
  id: number;
  title: string;
  description: string;
  stepsToReproduce?: string;
  expectedBehavior?: string;
  actualBehavior?: string;
  environment?: string;
  status: BugStatus;
  severity?: Severity;
  priority?: Priority;
  version?: string;
  tags?: string;
  linkedCommit?: string;
  reporter?: User;
  assignee?: User;
  duplicateOfId?: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  commentCount: number;
  attachmentCount: number;
}

export interface BugDetail extends Bug {
  comments: Comment[];
  attachments: Attachment[];
  history: BugHistory[];
}

export interface Comment {
  id: number;
  content: string;
  author?: User;
  isInternal: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface Attachment {
  id: number;
  fileName: string;
  filePath: string;
  contentType?: string;
  fileSize: number;
  uploadedBy?: User;
  uploadedAt: string;
}

export interface BugHistory {
  id: number;
  fieldChanged: string;
  oldValue?: string;
  newValue?: string;
  changedBy?: User;
  changedAt: string;
}

export interface DashboardStats {
  totalBugs: number;
  openBugs: number;
  inProgressBugs: number;
  resolvedBugs: number;
  criticalBugs: number;
  myAssignedBugs: number;
  averageResolutionHours: number;
  statusBreakdown: { status: string; count: number }[];
  severityBreakdown: { severity: string; count: number }[];
  recentBugs: Bug[];
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface BugFilter {
  search?: string;
  status?: BugStatus;
  severity?: Severity;
  priority?: Priority;
  assigneeId?: number;
  reporterId?: number;
  tags?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDesc?: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CreateBugDto {
  title: string;
  description: string;
  stepsToReproduce?: string;
  expectedBehavior?: string;
  actualBehavior?: string;
  environment?: string;
  version?: string;
  tags?: string;
}

export interface UpdateBugDto {
  title?: string;
  description?: string;
  stepsToReproduce?: string;
  expectedBehavior?: string;
  actualBehavior?: string;
  environment?: string;
  status?: BugStatus;
  severity?: Severity;
  priority?: Priority;
  assigneeId?: number;
  duplicateOfId?: number;
  linkedCommit?: string;
  version?: string;
  tags?: string;
}
