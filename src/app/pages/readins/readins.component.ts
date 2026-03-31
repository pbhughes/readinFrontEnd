import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { UserService } from '../../services/user.service';
import { Project, Personnel, ReadIn } from '../../models/models';
import { FmtDatePipe, ClassBadgeClassPipe } from '../../pipes/pipes';

@Component({
  selector: 'app-readins',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, FmtDatePipe, ClassBadgeClassPipe],
  template: `
    <div class="page-title">
      Read-Ins
      <div style="display:flex;gap:8px">
        <button *ngIf="userSvc.canWrite()" class="btn btn-primary" routerLink="/readins/edit">+ Add Read-In</button>
        <button class="btn btn-ghost" routerLink="/readins/edit">Open Read-In/Out Screen</button>
      </div>
    </div>
    <div class="search-bar">
      <select [(ngModel)]="filterProjectId" (ngModelChange)="applyFilter()">
        <option value="">All Projects</option>
        <option *ngFor="let p of projects()" [value]="p.id">{{ p.codeWord }}</option>
      </select>
      <input type="text" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search..." />
    </div>
    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Person</th><th>Clearance</th><th>Project</th><th>Classification</th>
            <th>Read In</th><th>Read Out</th><th>Authorized By</th>
            <th *ngIf="userSvc.canWrite()">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let r of pagedFiltered()">
            <td><strong (click)="openPersonnelEditor(r.personnel?.id)" style="cursor:pointer;color:var(--accent);text-decoration:underline">{{ r.personnel?.name || '—' }}</strong></td>
            <td><span [class]="r.personnel?.clearanceLevel | classBadgeClass">{{ r.personnel?.clearanceLevel }}</span></td>
            <td><code (click)="openProjectEditor(r.project?.id)" style="cursor:pointer;color:var(--accent);text-decoration:underline">{{ r.project?.codeWord || '—' }}</code></td>
            <td><span [class]="r.project?.classificationLevel | classBadgeClass">{{ r.project?.classificationLevel }}</span></td>
            <td>{{ r.readInDate | fmtDate }}</td>
            <td>
              <span *ngIf="r.readOutDate">{{ r.readOutDate | fmtDate }}</span>
              <span *ngIf="!r.readOutDate" class="badge badge-active">Active</span>
            </td>
            <td>{{ r.authorizedBy }}</td>
            <td *ngIf="userSvc.canWrite()" style="display:flex;gap:6px;flex-wrap:wrap">
              <a *ngIf="!r.readOutDate" class="btn btn-ghost btn-sm" [routerLink]="['/readins/edit', r.id]">Read-Out Screen</a>
              <button *ngIf="!r.readOutDate" class="btn btn-warning btn-sm" (click)="quickReadOut(r)">Read Out</button>
              <button class="btn btn-danger btn-sm" (click)="remove(r)">Delete</button>
            </td>
          </tr>
          <tr *ngIf="filtered().length === 0"><td colspan="8" class="empty">No read-ins</td></tr>
        </tbody>
      </table>
      <div class="modal-footer" *ngIf="totalPages() > 1">
        <button class="btn btn-ghost btn-sm" (click)="prevPage()" [disabled]="page() === 1">Previous</button>
        <span style="color:var(--text-muted)">Page {{ page() }} of {{ totalPages() }}</span>
        <button class="btn btn-ghost btn-sm" (click)="nextPage()" [disabled]="page() === totalPages()">Next</button>
      </div>
    </div>

    <!-- Quick Read-Out modal -->
    <div id="modal-overlay" *ngIf="readOutTarget()" (click)="closeModal($event)">
      <div id="modal">
        <div class="modal-header">
          <h2>Confirm Read-Out</h2>
          <button id="modal-close" (click)="readOutTarget.set(null)">&times;</button>
        </div>
        <div class="form-group"><label>Authorized By</label><input [(ngModel)]="roAuth" /></div>
        <div class="form-group"><label>Notes</label><textarea [(ngModel)]="roNotes"></textarea></div>
        <div class="modal-footer">
          <button class="btn btn-ghost" (click)="readOutTarget.set(null)">Cancel</button>
          <button class="btn btn-warning" (click)="submitReadOut()">Confirm Read-Out</button>
        </div>
      </div>
    </div>
  `,
})
export class ReadInsComponent implements OnInit {
  allReadIns = signal<ReadIn[]>([]);
  projects = signal<Project[]>([]);
  page = signal(1);
  readonly pageSize = 20;
  filterProjectId = '';
  searchTerm = '';
  readOutTarget = signal<ReadIn | null>(null);
  roAuth = '';
  roNotes = '';

  filtered(): ReadIn[] {
    let data = this.allReadIns();
    if (this.filterProjectId) data = data.filter(r => String(r.projectId) === String(this.filterProjectId));
    const q = this.searchTerm.toLowerCase();
    if (q) data = data.filter(r =>
      [r.personnel?.name, r.project?.codeWord, r.authorizedBy].join(' ').toLowerCase().includes(q)
    );
    return data;
  }

  pagedFiltered(): ReadIn[] {
    const start = (this.page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered().length / this.pageSize));
  }

  prevPage(): void {
    if (this.page() > 1) this.page.set(this.page() - 1);
  }

  nextPage(): void {
    if (this.page() < this.totalPages()) this.page.set(this.page() + 1);
  }

  resetPage(): void {
    this.page.set(1);
  }

  constructor(
    private api: ApiService,
    private toast: ToastService,
    public userSvc: UserService,
    private router: Router,
  ) {}

  async ngOnInit(): Promise<void> { await this.load(); }

  async load(): Promise<void> {
    const projects = await firstValueFrom(this.api.getProjects()).catch(() => [] as Project[]);
    this.projects.set(projects);
    const readIns: ReadIn[] = [];
    for (const p of projects) {
      const ri = await firstValueFrom(this.api.getReadInsByProject(p.id)).catch(() => [] as ReadIn[]);
      readIns.push(...ri);
    }
    this.allReadIns.set(readIns);
  }

  openProjectEditor(projectId?: number): void {
    if (projectId) this.router.navigate(['/projects/edit', projectId]);
  }

  openPersonnelEditor(personnelId?: number): void {
    if (personnelId) this.router.navigate(['/personnel/edit', personnelId]);
  }

  applyFilter(): void { this.resetPage(); }

  quickReadOut(r: ReadIn): void {
    this.roAuth = '';
    this.roNotes = '';
    this.readOutTarget.set(r);
  }

  async submitReadOut(): Promise<void> {
    const r = this.readOutTarget();
    if (!r) return;
    try {
      await firstValueFrom(this.api.readOut(r.id, { authorizedBy: this.roAuth, notes: this.roNotes }));
      this.toast.show('Read-out recorded');
      this.readOutTarget.set(null);
      await this.load();
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Read-out failed');
    }
  }

  async remove(r: ReadIn): Promise<void> {
    if (!confirm('Permanently delete this record?')) return;
    await firstValueFrom(this.api.deleteReadIn(r.id));
    this.toast.show('Record deleted');
    await this.load();
  }

  closeModal(e: MouseEvent): void {
    if ((e.target as HTMLElement).id === 'modal-overlay') this.readOutTarget.set(null);
  }
}
