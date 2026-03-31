import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { ProjectDto, ReadIn, Personnel, ChatMessage } from '../../models/models';
import { FmtDatePipe } from '../../pipes/pipes';

const CLASS_LEVELS = ['S', 'TS', 'TS/SCI', 'TS//SAR', 'SCI'];

@Component({
  selector: 'app-project-editor',
  standalone: true,
  imports: [FormsModule, RouterLink, FmtDatePipe],
  template: `
    <div class="page-title">
      Project Editor
      <div style="display:flex;gap:8px">
        <button class="btn btn-ghost" routerLink="/projects">Back to Projects</button>
        <button class="btn btn-primary" (click)="newRecord()">+ New Project</button>
      </div>
    </div>
    <div class="grid-2">
      @if (editing()) {
        <div class="card">
          <div class="card-header" (click)="panelChat.set(!panelChat())" style="cursor:pointer; user-select:none; display:flex; align-items:center; justify-content:space-between;">
            <span class="card-title">Project Chat</span>
            <span style="font-size:22px; color:var(--text-muted); line-height:1;">{{ panelChat() ? '⌃' : '⌄' }}</span>
          </div>
          @if (panelChat()) {
            <div style="display:grid; gap:8px; max-height:320px; overflow-y:auto; margin-bottom:12px;">
              @if (chatMessages().length === 0) {
                <p style="color:var(--text-muted)">No messages yet.</p>
              }
              @for (m of chatMessages(); track m.id) {
                <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:8px; padding:8px; background:var(--surface2); border:1px solid var(--border); border-radius:var(--radius);">
                  <div>
                    <span style="font-weight:600; font-size:12px;">{{ m.personnel?.name || 'Personnel #' + m.personnelId }}</span>
                    <span style="font-size:11px; color:var(--text-muted); margin-left:8px;">{{ m.sentAt | fmtDate }}</span>
                    <div style="margin-top:4px;">{{ m.message }}</div>
                  </div>
                  <button class="btn btn-danger btn-sm" style="flex-shrink:0;" (click)="deleteChatMessage(m)">Delete</button>
                </div>
              }
            </div>
            <div style="display:flex; gap:8px; align-items:flex-start;">
              <div style="flex:1; display:grid; gap:6px;">
                <select [(ngModel)]="chatPersonnelId" style="width:100%;">
                  <option [ngValue]="null" disabled>Select sender...</option>
                  @for (p of personnel(); track p.id) {
                    <option [ngValue]="p.id">{{ p.name }}</option>
                  }
                </select>
                <textarea [(ngModel)]="chatDraft" placeholder="Type a message..." rows="2" style="width:100%; resize:vertical;"></textarea>
              </div>
              <button class="btn btn-primary btn-sm" style="align-self:flex-end;" (click)="sendChatMessage()" [disabled]="!chatDraft.trim() || chatPersonnelId === null">Send</button>
            </div>
          }
        </div>
      }
      <div class="card">
        <div class="card-header" (click)="panelFiles.set(!panelFiles())" style="cursor:pointer; user-select:none; display:flex; align-items:center; justify-content:space-between;">
          <span class="card-title">Project Files</span>
          <span style="font-size:22px; color:var(--text-muted); line-height:1;">{{ panelFiles() ? '⌃' : '⌄' }}</span>
        </div>
        @if (panelFiles()) {
          @if (!editing()) {
            <p style="color:var(--text-muted)">Save a new project to manage files.</p>
          } @else {
            @if (filesLoading()) {
              <p style="color:var(--text-muted)">Loading files...</p>
            } @else {
              @if (!container()) {
                <p style="color:var(--text-muted); margin-bottom:8px;">No storage container exists for this project.</p>
              }
              @if (files().length > 0) {
                <div style="display:grid; gap:6px; margin-bottom:12px;">
                  @for (f of files(); track f) {
                    <div style="display:flex; align-items:center; justify-content:space-between; padding:6px 8px; background:var(--surface2); border:1px solid var(--border); border-radius:var(--radius);">
                      <span style="font-size:13px; color:var(--text);">{{ f }}</span>
                      <div style="display:flex; gap:6px;">
                        <button class="btn btn-ghost btn-sm" (click)="downloadFile(f)">Download</button>
                        <button class="btn btn-danger btn-sm" (click)="deleteBlob(f)">Delete</button>
                      </div>
                    </div>
                  }
                </div>
              }
              @if (container() && files().length === 0) {
                <p style="color:var(--text-muted); margin-bottom:8px;">No files in this project's container.</p>
              }
              @if (container()) {
                <div style="margin-top:12px; display:grid; gap:8px;">
                  <select [(ngModel)]="uploadPersonnelId" style="width:100%;">
                    <option [ngValue]="null" disabled>Upload as...</option>
                    @for (p of personnel(); track p.id) {
                      <option [ngValue]="p.id">{{ p.name }}</option>
                    }
                  </select>
                  <div
                    (dragover)="onDragOver($event)"
                    (dragleave)="onDragLeave($event)"
                    (drop)="onDrop($event)"
                    style="border:2px dashed var(--border); border-radius:var(--radius); padding:20px; text-align:center; cursor:pointer; transition:border-color 0.15s, background 0.15s;"
                    [style.border-color]="dragOver() ? 'var(--primary)' : 'var(--border)'"
                    [style.background]="dragOver() ? 'var(--surface2)' : 'transparent'">
                    <p style="color:var(--text-muted); margin:0 0 8px;">Drop a file here to upload</p>
                    <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
                      Browse
                      <input type="file" style="display:none" (change)="onFileInput($event)" />
                    </label>
                    @if (uploading()) {
                      <p style="color:var(--text-muted); margin:8px 0 0; font-size:12px;">Uploading...</p>
                    }
                  </div>
                </div>
              }
              @if (!container()) {
                <div class="modal-footer" style="padding-top:0">
                  <button class="btn btn-primary btn-sm" (click)="createContainer()">Create Storage Container</button>
                </div>
              }
            }
          }
        }
      </div>
      <div class="card">
        <div class="card-header" (click)="panelProject.set(!panelProject())" style="cursor:pointer; user-select:none; display:flex; align-items:center; justify-content:space-between;">
          <span class="card-title">{{ editing() ? 'Edit Project' : 'Create Project' }}</span>
          <span style="font-size:22px; color:var(--text-muted); line-height:1;">{{ panelProject() ? '⌃' : '⌄' }}</span>
        </div>
        @if (panelProject()) {
          <div class="form-row">
            <div class="form-group"><label>Project Name</label><input [(ngModel)]="form.name" /></div>
            <div class="form-group"><label>Code Word</label><input [(ngModel)]="form.codeWord" /></div>
          </div>
          <div class="form-group"><label>Classification Level</label>
            <select [(ngModel)]="form.classificationLevel">
              @for (l of classLevels; track l) {
                <option [value]="l">{{ l }}</option>
              }
            </select>
          </div>
          <div class="form-group"><label>Description</label><textarea [(ngModel)]="form.description"></textarea></div>
          <div class="modal-footer">
            <button class="btn btn-ghost" routerLink="/projects">Cancel</button>
            @if (editing()) {
              <button class="btn btn-danger" (click)="deleteProject()">Delete Project</button>
            }
            <button class="btn btn-primary" (click)="save()">{{ editing() ? 'Save Changes' : 'Create Project' }}</button>
          </div>
        }
      </div>
      <div class="card">
        <div class="card-header" (click)="panelReadIns.set(!panelReadIns())" style="cursor:pointer; user-select:none; display:flex; align-items:center; justify-content:space-between;">
          <span class="card-title">Read-Ins ({{ readIns().length }})</span>
          <span style="font-size:22px; color:var(--text-muted); line-height:1;">{{ panelReadIns() ? '⌃' : '⌄' }}</span>
        </div>
        @if (panelReadIns()) {
          @if (editing()) {
            <table>
              <thead><tr><th>Personnel</th><th>Read In Date</th><th>Read Out Date</th><th>Authorized By</th><th>Action</th></tr></thead>
              <tbody>
                @for (r of pagedReadIns(); track r.id) {
                  <tr>
                    <td><strong>{{ r.personnel?.name || '—' }}</strong></td>
                    <td>{{ r.readInDate | fmtDate }}</td>
                    <td>{{ r.readOutDate ? (r.readOutDate | fmtDate) : '—' }}</td>
                    <td>{{ r.authorizedBy || '—' }}</td>
                    <td><button class="btn btn-warning btn-sm" (click)="readOut(r)" [disabled]="!!r.readOutDate">Read Out</button></td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" class="empty">No read-ins</td></tr>
                }
              </tbody>
            </table>
            @if (readInTotalPages() > 1) {
              <div class="modal-footer">
                <button class="btn btn-ghost btn-sm" (click)="readInPrevPage()" [disabled]="readInPage() === 1">Previous</button>
                <span style="color:var(--text-muted)">Page {{ readInPage() }} of {{ readInTotalPages() }}</span>
                <button class="btn btn-ghost btn-sm" (click)="readInNextPage()" [disabled]="readInPage() === readInTotalPages()">Next</button>
              </div>
            }
          } @else {
            <p style="color:var(--text-muted)">No read-ins (save a new project to view)</p>
          }
        }
      </div>
    </div>
  `,
})
export class ProjectEditorComponent implements OnInit {
  editing = signal(false);
  readIns = signal<ReadIn[]>([]);
  readInPage = signal(1);
  readonly pageSize = 20;
  classLevels = CLASS_LEVELS;
  form: ProjectDto = { name: '', codeWord: '', classificationLevel: 'S', description: '' };
  private projectId: number | null = null;

  container = signal<string | null>(null);
  files = signal<string[]>([]);
  filesLoading = signal(false);
  dragOver = signal(false);
  uploading = signal(false);
  uploadPersonnelId: number | null = null;

  panelProject = signal(true);
  panelFiles = signal(true);
  panelReadIns = signal(true);
  panelChat = signal(true);

  chatMessages = signal<ChatMessage[]>([]);
  personnel = signal<Personnel[]>([]);
  chatPersonnelId: number | null = null;
  chatDraft = '';

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    const [project, readIns, personnel] = await Promise.all([
      id ? firstValueFrom(this.api.getProjectById(+id)).catch(() => null) : Promise.resolve(null),
      id ? firstValueFrom(this.api.getReadInsByProject(+id)).catch(() => [] as ReadIn[]) : Promise.resolve([] as ReadIn[]),
      firstValueFrom(this.api.getPersonnel()).catch(() => [] as Personnel[]),
    ]);
    this.personnel.set(personnel);
    if (project) {
      this.projectId = project.id;
      this.form = { name: project.name, codeWord: project.codeWord, classificationLevel: project.classificationLevel, description: project.description };
      this.editing.set(true);
      await Promise.all([
        this.loadFiles(project.id),
        this.loadChatMessages(project.id),
      ]);
    }
    this.readIns.set(readIns);
    this.readInPage.set(1);
  }

  private async loadChatMessages(projectId: number): Promise<void> {
    const messages = await firstValueFrom(this.api.getChatMessages(projectId)).catch(() => [] as ChatMessage[]);
    this.chatMessages.set(messages);
  }

  async sendChatMessage(): Promise<void> {
    if (!this.projectId || !this.chatDraft.trim() || this.chatPersonnelId === null) return;
    try {
      const msg = await firstValueFrom(this.api.sendChatMessage(this.projectId, { personnelId: this.chatPersonnelId, message: this.chatDraft.trim() }));
      this.chatMessages.update(msgs => [...msgs, msg]);
      this.chatDraft = '';
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Send failed');
    }
  }

  async deleteChatMessage(msg: ChatMessage): Promise<void> {
    if (!this.projectId || !confirm('Delete this message?')) return;
    try {
      await firstValueFrom(this.api.deleteChatMessage(this.projectId, msg.id));
      this.chatMessages.update(msgs => msgs.filter(m => m.id !== msg.id));
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Delete failed');
    }
  }

  private async loadFiles(projectId: number): Promise<void> {
    this.filesLoading.set(true);
    try {
      const container = await firstValueFrom(this.api.getProjectContainer(projectId)).catch(() => null);
      this.container.set(container);
      if (container) {
        const files = await firstValueFrom(this.api.listFiles(container)).catch(() => [] as string[]);
        this.files.set(files);
      }
    } finally {
      this.filesLoading.set(false);
    }
  }

  async createContainer(): Promise<void> {
    if (!this.projectId) return;
    try {
      const container = await firstValueFrom(this.api.createProjectContainer(this.projectId, this.form.name ?? ''));
      this.container.set(container);
      this.files.set([]);
      this.toast.show('Storage container created');
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Failed to create container');
    }
  }

  onDragOver(e: DragEvent): void {
    e.preventDefault();
    this.dragOver.set(true);
  }

  onDragLeave(e: DragEvent): void {
    e.preventDefault();
    this.dragOver.set(false);
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.dragOver.set(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) this.uploadFile(file);
  }

  onFileInput(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) this.uploadFile(file);
  }

  private sanitizeBlobName(name: string): string {
    return name.trim().toLowerCase().replace(/[^a-z0-9.\-_]/g, '-');
  }

  private async uploadFile(file: File): Promise<void> {
    const container = this.container();
    if (!container || this.uploadPersonnelId === null) {
      this.toast.error('Select a personnel before uploading');
      return;
    }
    const blobName = this.sanitizeBlobName(file.name);
    this.uploading.set(true);
    try {
      await firstValueFrom(this.api.uploadFile(container, blobName, file, this.uploadPersonnelId));
      this.toast.show(`${file.name} uploaded`);
      const files = await firstValueFrom(this.api.listFiles(container)).catch(() => [] as string[]);
      this.files.set(files);
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Upload failed');
    } finally {
      this.uploading.set(false);
    }
  }

  async deleteBlob(blobName: string): Promise<void> {
    const container = this.container();
    if (!container || !confirm(`Delete ${blobName}?`)) return;
    try {
      await firstValueFrom(this.api.deleteBlob(container, blobName));
      this.files.update(files => files.filter(f => f !== blobName));
      this.toast.show(`${blobName} deleted`);
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Delete failed');
    }
  }

  async downloadFile(blobName: string): Promise<void> {
    const container = this.container();
    if (!container) return;
    try {
      const blob = await firstValueFrom(this.api.downloadFile(container, blobName));
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = blobName;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Download failed');
    }
  }

  newRecord(): void { this.router.navigate(['/projects/new']); }

  async save(): Promise<void> {
    try {
      if (this.editing() && this.projectId) {
        await firstValueFrom(this.api.updateProject(this.projectId, this.form));
        this.toast.show('Project updated');
      } else {
        await firstValueFrom(this.api.createProject(this.form));
        this.toast.show('Project created');
      }
      this.router.navigate(['/projects']);
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Save failed');
    }
  }

  async deleteProject(): Promise<void> {
    if (!this.projectId || !confirm('Delete this project?')) return;
    await this.deleteById(this.projectId);
  }

  async deleteById(id: number): Promise<void> {
    if (!confirm('Delete this project?')) return;
    try {
      await firstValueFrom(this.api.deleteProject(id));
      this.toast.show('Project deleted');
      this.router.navigate(['/projects']);
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Delete failed');
    }
  }

  async readOut(readIn: ReadIn): Promise<void> {
    if (!this.projectId) return;
    if (!confirm(`Read out ${readIn.personnel?.name || 'this person'} from this project?`)) return;
    try {
      await firstValueFrom(this.api.readOut(readIn.id, {
        authorizedBy: 'System (project editor)',
        notes: 'Manual read-out from Project Editor',
      }));
      await this.reloadReadIns(this.projectId);
      this.toast.show('Read-out complete');
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Read-out failed');
    }
  }

  private async reloadReadIns(projectId: number): Promise<void> {
    const readIns = await firstValueFrom(this.api.getReadInsByProject(projectId)).catch(() => [] as ReadIn[]);
    this.readIns.set(readIns);
    this.readInPage.set(1);
  }

  pagedReadIns(): ReadIn[] {
    const start = (this.readInPage() - 1) * this.pageSize;
    return this.readIns().slice(start, start + this.pageSize);
  }

  readInTotalPages(): number {
    return Math.max(1, Math.ceil(this.readIns().length / this.pageSize));
  }

  readInPrevPage(): void {
    if (this.readInPage() > 1) this.readInPage.set(this.readInPage() - 1);
  }

  readInNextPage(): void {
    if (this.readInPage() < this.readInTotalPages()) this.readInPage.set(this.readInPage() + 1);
  }
}
