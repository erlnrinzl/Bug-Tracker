import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Bug, BugDetail, BugFilter, Comment, CreateBugDto, DashboardStats,
  PagedResult, UpdateBugDto, User
} from '../models';

@Injectable({ providedIn: 'root' })
export class BugService {
  private api = `${environment.apiUrl}/bugs`;

  constructor(private http: HttpClient) {}

  getBugs(filter: BugFilter = {}): Observable<PagedResult<Bug>> {
    let params = new HttpParams();
    Object.entries(filter).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, v.toString());
    });
    return this.http.get<PagedResult<Bug>>(this.api, { params });
  }

  getBug(id: number): Observable<BugDetail> {
    return this.http.get<BugDetail>(`${this.api}/${id}`);
  }

  createBug(dto: CreateBugDto): Observable<Bug> {
    return this.http.post<Bug>(this.api, dto);
  }

  updateBug(id: number, dto: UpdateBugDto): Observable<Bug> {
    return this.http.put<Bug>(`${this.api}/${id}`, dto);
  }

  deleteBug(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }

  addComment(bugId: number, content: string, isInternal = false): Observable<Comment> {
    return this.http.post<Comment>(`${this.api}/${bugId}/comments`, { content, isInternal });
  }

  uploadAttachment(bugId: number, file: File): Observable<any> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post(`${this.api}/${bugId}/attachments`, fd);
  }

  getDashboard(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.api}/dashboard`);
  }

  getAssignableUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.api}/assignable-users`);
  }
}
