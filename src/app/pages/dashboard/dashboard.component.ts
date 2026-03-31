import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { Personnel, Project, ReadIn } from '../../models/models';
import { FmtDatePipe, ClassBadgeClassPipe } from '../../pipes/pipes';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FmtDatePipe, ClassBadgeClassPipe],
  template: `
    <div class="page-title">Dashboard</div>
    <ng-container *ngIf="!loading(); else spinner">
      <div class="grid-4" style="margin-bottom:28px">
        <div class="stat-tile"><div class="stat-num">{{ personnel().length }}</div><div class="stat-label">Personnel</div></div>
        <div class="stat-tile"><div class="stat-num">{{ projects().length }}</div><div class="stat-label">Projects</div></div>
        <div class="stat-tile"><div class="stat-num">{{ activeReadIns().length }}</div><div class="stat-label">Active Read-Ins</div></div>
        <div class="stat-tile"><div class="stat-num">{{ readOutCount() }}</div><div class="stat-label">Read-Outs</div></div>
      </div>
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><span class="card-title">Recent Read-Ins</span></div>
          <table>
            <thead><tr><th>Person</th><th>Project</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              <tr *ngFor="let r of pagedRecentReadIns()">
                <td>{{ r.personnel?.name || '—' }}</td>
                <td><code>{{ r.project?.codeWord || '—' }}</code></td>
                <td>{{ r.readInDate | fmtDate }}</td>
                <td>
                  <span *ngIf="r.readOutDate" class="badge badge-inactive">Read Out</span>
                  <span *ngIf="!r.readOutDate" class="badge badge-active">Active</span>
                </td>
              </tr>
              <tr *ngIf="recentReadIns().length === 0"><td colspan="4" class="empty">No read-ins yet</td></tr>
            </tbody>
          </table>
          <div class="modal-footer" *ngIf="recentTotalPages() > 1">
            <button class="btn btn-ghost btn-sm" (click)="recentPrevPage()" [disabled]="recentPage() === 1">Previous</button>
            <span style="color:var(--text-muted)">Page {{ recentPage() }} of {{ recentTotalPages() }}</span>
            <button class="btn btn-ghost btn-sm" (click)="recentNextPage()" [disabled]="recentPage() === recentTotalPages()">Next</button>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="card-title">All Configured Projects ({{ projects().length }})</span></div>
          <table>
            <thead><tr><th>Project</th><th>Name</th><th>Classification</th><th>Description</th><th>Active</th></tr></thead>
            <tbody>
              <tr *ngFor="let p of pagedProjects()">
                <td><strong>{{ p.codeWord || '—' }}</strong></td>
                <td>{{ p.name || '—' }}</td>
                <td><span [class]="p.classificationLevel | classBadgeClass">{{ p.classificationLevel }}</span></td>
                <td>{{ p.description || '—' }}</td>
                <td>{{ activeCountForProject(p.id) }}</td>
              </tr>
              <tr *ngIf="projects().length === 0"><td colspan="5" class="empty">No projects configured</td></tr>
            </tbody>
          </table>
          <div class="modal-footer" *ngIf="projectTotalPages() > 1">
            <button class="btn btn-ghost btn-sm" (click)="projectPrevPage()" [disabled]="projectPage() === 1">Previous</button>
            <span style="color:var(--text-muted)">Page {{ projectPage() }} of {{ projectTotalPages() }}</span>
            <button class="btn btn-ghost btn-sm" (click)="projectNextPage()" [disabled]="projectPage() === projectTotalPages()">Next</button>
          </div>
        </div>
      </div>
    </ng-container>
    <ng-template #spinner><p style="color:var(--text-muted)">Loading...</p></ng-template>
  `,
})
export class DashboardComponent implements OnInit {
  loading = signal(true);
  personnel = signal<Personnel[]>([]);
  projects = signal<Project[]>([]);
  allReadIns = signal<ReadIn[]>([]);
  recentPage = signal(1);
  projectPage = signal(1);
  readonly pageSize = 20;

  activeReadIns = signal<ReadIn[]>([]);
  recentReadIns = signal<ReadIn[]>([]);
  readOutCount = signal(0);

  constructor(private api: ApiService) {}

  async ngOnInit(): Promise<void> {
    const [p, proj] = await Promise.all([
      firstValueFrom(this.api.getPersonnel()).catch(() => [] as Personnel[]),
      firstValueFrom(this.api.getProjects()).catch(() => [] as Project[]),
    ]);
    this.personnel.set(p);
    this.projects.set(proj);

    const readIns: ReadIn[] = [];
    for (const project of proj) {
      const ri = await firstValueFrom(this.api.getReadInsByProject(project.id)).catch(() => [] as ReadIn[]);
      readIns.push(...ri);
    }
    this.allReadIns.set(readIns);
    this.activeReadIns.set(readIns.filter(r => !r.readOutDate));
    this.recentReadIns.set([...readIns].sort((a, b) => (b.readInDate ?? '').localeCompare(a.readInDate ?? '')));
    this.readOutCount.set(readIns.filter(r => !!r.readOutDate).length);
    this.recentPage.set(1);
    this.projectPage.set(1);
    this.loading.set(false);
  }

  activeCountForProject(projectId: number): number {
    return this.allReadIns().filter(r => r.projectId === projectId && !r.readOutDate).length;
  }

  pagedRecentReadIns(): ReadIn[] {
    const start = (this.recentPage() - 1) * this.pageSize;
    return this.recentReadIns().slice(start, start + this.pageSize);
  }

  recentTotalPages(): number {
    return Math.max(1, Math.ceil(this.recentReadIns().length / this.pageSize));
  }

  recentPrevPage(): void {
    if (this.recentPage() > 1) this.recentPage.set(this.recentPage() - 1);
  }

  recentNextPage(): void {
    if (this.recentPage() < this.recentTotalPages()) this.recentPage.set(this.recentPage() + 1);
  }

  pagedProjects(): Project[] {
    const start = (this.projectPage() - 1) * this.pageSize;
    return this.projects().slice(start, start + this.pageSize);
  }

  projectTotalPages(): number {
    return Math.max(1, Math.ceil(this.projects().length / this.pageSize));
  }

  projectPrevPage(): void {
    if (this.projectPage() > 1) this.projectPage.set(this.projectPage() - 1);
  }

  projectNextPage(): void {
    if (this.projectPage() < this.projectTotalPages()) this.projectPage.set(this.projectPage() + 1);
  }
}
