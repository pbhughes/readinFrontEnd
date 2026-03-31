import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { UserService } from '../../services/user.service';
import { Project } from '../../models/models';
import { ClassBadgeClassPipe } from '../../pipes/pipes';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, RouterLink, ClassBadgeClassPipe],
  template: `
    <div class="page-title">
      Projects
      <div style="display:flex;gap:8px">
        <button *ngIf="userSvc.canWrite()" class="btn btn-primary" routerLink="/projects/new">+ Add Project</button>
        <button class="btn btn-ghost" routerLink="/projects/new">Open Project Editor</button>
      </div>
    </div>
    <div class="grid-2">
      <div class="card" *ngFor="let p of pagedList()" (click)="openEditor(p.id)" style="cursor:pointer">
        <div class="card-header">
          <span class="card-title"><code>{{ p.codeWord }}</code></span>
          <span [class]="p.classificationLevel | classBadgeClass">{{ p.classificationLevel }}</span>
        </div>
        <p style="color:var(--text-muted);margin-bottom:12px">{{ p.description || 'No description' }}</p>
        <div style="display:flex;gap:8px" *ngIf="userSvc.canWrite()" (click)="$event.stopPropagation()">
          <a class="btn btn-ghost btn-sm" [routerLink]="['/projects/edit', p.id]">Edit</a>
          <button class="btn btn-danger btn-sm" (click)="remove(p)">Delete</button>
        </div>
      </div>
      <p *ngIf="list().length === 0" class="empty">No projects</p>
    </div>
    <div class="modal-footer" *ngIf="totalPages() > 1">
      <button class="btn btn-ghost btn-sm" (click)="prevPage()" [disabled]="page() === 1">Previous</button>
      <span style="color:var(--text-muted)">Page {{ page() }} of {{ totalPages() }}</span>
      <button class="btn btn-ghost btn-sm" (click)="nextPage()" [disabled]="page() === totalPages()">Next</button>
    </div>
  `,
})
export class ProjectsComponent implements OnInit {
  list = signal<Project[]>([]);
  page = signal(1);
  readonly pageSize = 20;

  constructor(
    private api: ApiService,
    private toast: ToastService,
    public userSvc: UserService,
    private router: Router,
  ) {}

  async ngOnInit(): Promise<void> { await this.load(); }

  openEditor(id: number): void {
    this.router.navigate(['/projects/edit', id]);
  }

  async load(): Promise<void> {
    this.list.set(await firstValueFrom(this.api.getProjects()).catch(() => []));
    this.page.set(1);
  }

  pagedList(): Project[] {
    const start = (this.page() - 1) * this.pageSize;
    return this.list().slice(start, start + this.pageSize);
  }

  totalPages(): number {
    return Math.max(1, Math.ceil(this.list().length / this.pageSize));
  }

  prevPage(): void {
    if (this.page() > 1) this.page.set(this.page() - 1);
  }

  nextPage(): void {
    if (this.page() < this.totalPages()) this.page.set(this.page() + 1);
  }

  async remove(p: Project): Promise<void> {
    if (!confirm(`Delete project "${p.codeWord}"?`)) return;
    try {
      await firstValueFrom(this.api.deleteProject(p.id));
      this.toast.show('Project deleted');
      await this.load();
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Delete failed');
    }
  }
}
