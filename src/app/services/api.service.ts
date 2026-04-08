import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiConfigService } from './api-config.service';
import {
  Personnel, PersonnelDto,
  Project, ProjectDto,
  ReadIn, ReadInDto, ReadOutDto,
  ChatMessage, ChatMessageDto,
  AuditLog, UserInfo, InviteRequest,
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient, private config: ApiConfigService) { }

  private url(path: string): string {
    return `${this.config.base}${path}`;
  }

  // ── Personnel ────────────────────────────────────────────────────────────
  getPersonnel(): Observable<Personnel[]> {
    return this.http.get<Personnel[]>(this.url('/personnel?includeInactive=true'));
  }
  getPersonnelById(id: number): Observable<Personnel> {
    return this.http.get<Personnel>(this.url(`/personnel/${id}`));
  }
  createPersonnel(dto: PersonnelDto): Observable<Personnel> {
    return this.http.post<Personnel>(this.url('/personnel'), dto);
  }
  updatePersonnel(id: number, dto: PersonnelDto): Observable<Personnel> {
    return this.http.put<Personnel>(this.url(`/personnel/${id}`), dto);
  }
  deletePersonnel(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/personnel/${id}`));
  }
  getPersonnelReadIns(id: number): Observable<ReadIn[]> {
    return this.http.get<ReadIn[]>(this.url(`/readins/person/${id}`));
  }

  // ── Projects ─────────────────────────────────────────────────────────────
  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(this.url('/projects'));
  }
  getProjectById(id: number): Observable<Project> {
    return this.http.get<Project>(this.url(`/projects/${id}`));
  }
  createProject(dto: ProjectDto): Observable<Project> {
    return this.http.post<Project>(this.url('/projects'), dto);
  }
  updateProject(id: number, dto: ProjectDto): Observable<Project> {
    return this.http.put<Project>(this.url(`/projects/${id}`), dto);
  }
  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/projects/${id}`));
  }

  // ── Read-Ins ──────────────────────────────────────────────────────────────
  getReadInsByProject(projectId: number): Observable<ReadIn[]> {
    return this.http.get<ReadIn[]>(this.url(`/readins/project/${projectId}`));
  }
  createReadIn(dto: ReadInDto): Observable<ReadIn> {
    return this.http.post<ReadIn>(this.url('/readins'), dto);
  }
  readOut(id: number, dto: ReadOutDto): Observable<ReadIn> {
    return this.http.patch<ReadIn>(this.url(`/readins/${id}/readout`), dto);
  }
  deleteReadIn(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/readins/${id}`));
  }

  // ── Files ─────────────────────────────────────────────────────────────────
  getProjectContainer(projectId: number): Observable<string | null> {
    return this.http.get<any>(this.url(`/files/containers/project/${projectId}`)).pipe(
      map(r => ApiService.extractContainerName(r))
    );
  }
  createProjectContainer(projectId: number, projectName: string): Observable<string> {
    const slug = projectName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return this.http.post<any>(this.url(`/files/containers/project/${projectId}`), { name: slug }).pipe(
      map(r => ApiService.extractContainerName(r) ?? slug)
    );
  }
  listFiles(container: string): Observable<string[]> {
    return this.http.get<any[]>(this.url(`/files/${encodeURIComponent(container)}`)).pipe(
      map(items => (items ?? []).map(item =>
        typeof item === 'string' ? item : (item.name ?? item.blobName ?? item.fileName ?? item.value ?? String(item))
      ))
    );
  }

  private static extractContainerName(r: any): string | null {
    if (!r) return null;
    if (typeof r === 'string') return r;
    return r.containerName ?? r.name ?? r.container ?? r.value ?? null;
  }
  downloadFile(container: string, blobName: string): Observable<Blob> {
    return this.http.get(this.url(`/files/${container}/${encodeURIComponent(blobName)}`), { responseType: 'blob' });
  }

  // ── Invite ───────────────────────────────────────────────────────────────
  invite(request: InviteRequest): Observable<void> {
    return this.http.post<void>(this.url('/invite'), request);
  }
  uploadFile(container: string, blobName: string, file: File, personnelId: number): Observable<void> {
    const form = new FormData();
    form.append('file', file);
    form.append('personnelId', personnelId.toString());
    return this.http.post<void>(this.url(`/files/${container}/${encodeURIComponent(blobName)}`), form);
  }
  deleteBlob(container: string, blobName: string): Observable<void> {
    return this.http.delete<void>(this.url(`/files/${container}/${encodeURIComponent(blobName)}`));
  }

  // ── Chat ──────────────────────────────────────────────────────────────────
  getChatMessages(projectId: number): Observable<ChatMessage[]> {
    return this.http.get<ChatMessage[]>(this.url(`/projects/${projectId}/chat`));
  }
  sendChatMessage(projectId: number, dto: ChatMessageDto): Observable<ChatMessage> {
    return this.http.post<ChatMessage>(this.url(`/projects/${projectId}/chat`), dto);
  }
  deleteChatMessage(projectId: number, messageId: number): Observable<void> {
    return this.http.delete<void>(this.url(`/projects/${projectId}/chat/${messageId}`));
  }

  // ── Audit ─────────────────────────────────────────────────────────────────
  getAuditLogs(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.url('/audit'));
  }
  getAuditLogsByAction(action: string): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.url(`/audit/action/${encodeURIComponent(action)}`));
  }

  // ── UserInfo ──────────────────────────────────────────────────────────────
  getUserInfo(): Observable<UserInfo> {
    return this.http.get<UserInfo>(this.url('/userinfo'));
  }
}
