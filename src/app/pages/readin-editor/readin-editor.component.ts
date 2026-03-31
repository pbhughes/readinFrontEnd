import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { Project, Personnel, ReadIn } from '../../models/models';
import { FmtDatePipe } from '../../pipes/pipes';

@Component({
  selector: 'app-readin-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, FmtDatePipe],
  template: `
    <div class="page-title">
      Read-In / Read-Out Editor
      <button class="btn btn-ghost" routerLink="/readins">Back to Read-Ins</button>
    </div>
    <div class="grid-2">
      <!-- Create Read-In -->
      <div class="card">
        <div class="card-header"><span class="card-title">Create Read-In</span></div>
        <div class="form-group"><label>Personnel</label>
          <select [(ngModel)]="inPersonnelId">
            <option *ngFor="let p of personnel()" [value]="p.id">{{ p.name }} ({{ p.rank || '—' }})</option>
          </select>
        </div>
        <div class="form-group"><label>Project</label>
          <select [(ngModel)]="inProjectId">
            <option *ngFor="let p of projects()" [value]="p.id">{{ p.codeWord }} — {{ p.classificationLevel || '—' }}</option>
          </select>
        </div>
        <div class="form-group"><label>Authorized By</label><input [(ngModel)]="inAuth" /></div>
        <div class="form-group"><label>Notes</label><textarea [(ngModel)]="inNotes"></textarea></div>
        <div class="modal-footer">
          <button class="btn btn-primary" (click)="submitReadIn()">Submit Read-In</button>
        </div>
      </div>

      <!-- Read Out -->
      <div class="card">
        <div class="card-header"><span class="card-title">Read Out Personnel</span></div>
        <div class="form-group"><label>Active Read-In</label>
          <select [(ngModel)]="outReadInId" [disabled]="activeReadIns().length === 0">
            <option *ngFor="let r of activeReadIns()" [value]="r.id" [selected]="r.id === preSelectedId()">
              {{ r.personnel?.name || '—' }} on {{ r.project?.codeWord || '—' }} ({{ r.readInDate | fmtDate }})
            </option>
          </select>
        </div>
        <div class="form-group"><label>Authorized By</label><input [(ngModel)]="outAuth" /></div>
        <div class="form-group"><label>Notes</label><textarea [(ngModel)]="outNotes"></textarea></div>
        <div class="modal-footer">
          <button class="btn btn-warning" (click)="submitReadOut()" [disabled]="activeReadIns().length === 0">Submit Read-Out</button>
        </div>
        <p *ngIf="activeReadIns().length === 0" class="empty">No active read-ins available.</p>
      </div>
    </div>

    <!-- Active read-ins table -->
    <div class="card" style="margin-top:16px">
      <div class="card-header"><span class="card-title">Active Read-Ins ({{ activeReadIns().length }})</span></div>
      <table>
        <thead><tr><th>Person</th><th>Project</th><th>Read In</th><th>Action</th></tr></thead>
        <tbody>
          <tr *ngFor="let r of pagedActiveReadIns()">
            <td>{{ r.personnel?.name || '—' }}</td>
            <td><code>{{ r.project?.codeWord || '—' }}</code></td>
            <td>{{ r.readInDate | fmtDate }}</td>
            <td><button class="btn btn-ghost btn-sm" (click)="selectForReadOut(r.id)">Select for Read-Out</button></td>
          </tr>
          <tr *ngIf="activeReadIns().length === 0"><td colspan="4" class="empty">No active read-ins</td></tr>
        </tbody>
      </table>
      <div class="modal-footer" *ngIf="activeTotalPages() > 1">
        <button class="btn btn-ghost btn-sm" (click)="activePrevPage()" [disabled]="activePage() === 1">Previous</button>
        <span style="color:var(--text-muted)">Page {{ activePage() }} of {{ activeTotalPages() }}</span>
        <button class="btn btn-ghost btn-sm" (click)="activeNextPage()" [disabled]="activePage() === activeTotalPages()">Next</button>
      </div>
    </div>
  `,
})
export class ReadInEditorComponent implements OnInit {
  projects = signal<Project[]>([]);
  personnel = signal<Personnel[]>([]);
  activeReadIns = signal<ReadIn[]>([]);
  activePage = signal(1);
  readonly pageSize = 20;
  preSelectedId = signal<number | null>(null);

  inPersonnelId: number | null = null;
  inProjectId: number | null = null;
  inAuth = '';
  inNotes = '';

  outReadInId: number | null = null;
  outAuth = '';
  outNotes = '';

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  async ngOnInit(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.preSelectedId.set(+idParam);
      this.outReadInId = +idParam;
    }
    await this.load();
  }

  async load(): Promise<void> {
    const [projects, personnel] = await Promise.all([
      firstValueFrom(this.api.getProjects()).catch(() => [] as Project[]),
      firstValueFrom(this.api.getPersonnel()).catch(() => [] as Personnel[]),
    ]);
    this.projects.set(projects);
    this.personnel.set(personnel);
    if (personnel.length) this.inPersonnelId = personnel[0].id;
    if (projects.length) this.inProjectId = projects[0].id;

    const readIns: ReadIn[] = [];
    for (const p of projects) {
      const ri = await firstValueFrom(this.api.getReadInsByProject(p.id)).catch(() => [] as ReadIn[]);
      readIns.push(...ri);
    }
    const active = readIns.filter(r => !r.readOutDate);
    this.activeReadIns.set(active);
    this.activePage.set(1);
    if (!this.outReadInId && active.length) this.outReadInId = active[0].id;
  }

  selectForReadOut(id: number): void {
    this.outReadInId = id;
    this.preSelectedId.set(id);
  }

  async submitReadIn(): Promise<void> {
    if (!this.inPersonnelId || !this.inProjectId) return;
    try {
      await firstValueFrom(this.api.createReadIn({
        personnelId: +this.inPersonnelId,
        projectId: +this.inProjectId,
        authorizedBy: this.inAuth,
        notes: this.inNotes,
      }));
      this.toast.show('Read-in recorded');
      this.inAuth = '';
      this.inNotes = '';
      await this.load();
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Read-in failed');
    }
  }

  async submitReadOut(): Promise<void> {
    if (!this.outReadInId) return;
    try {
      await firstValueFrom(this.api.readOut(+this.outReadInId, { authorizedBy: this.outAuth, notes: this.outNotes }));
      this.toast.show('Read-out recorded');
      this.outAuth = '';
      this.outNotes = '';
      await this.load();
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Read-out failed');
    }
  }

  pagedActiveReadIns(): ReadIn[] {
    const start = (this.activePage() - 1) * this.pageSize;
    return this.activeReadIns().slice(start, start + this.pageSize);
  }

  activeTotalPages(): number {
    return Math.max(1, Math.ceil(this.activeReadIns().length / this.pageSize));
  }

  activePrevPage(): void {
    if (this.activePage() > 1) this.activePage.set(this.activePage() - 1);
  }

  activeNextPage(): void {
    if (this.activePage() < this.activeTotalPages()) this.activePage.set(this.activePage() + 1);
  }
}
