import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { UserService } from '../../services/user.service';
import { Personnel, ReadIn } from '../../models/models';
import { FmtDatePipe, ClassBadgeClassPipe } from '../../pipes/pipes';

@Component({
  selector: 'app-personnel',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, FmtDatePipe, ClassBadgeClassPipe],
  template: `
    <style>
      .link-style { color: var(--accent); text-decoration: underline; cursor: pointer; }
    </style>
    <div class="page-title">
      All Personnel ({{ list().length }})
      <div style="display:flex;gap:8px">
        <button *ngIf="userSvc.canWrite()" class="btn btn-primary" routerLink="/personnel/new">+ Add Personnel</button>
        <button class="btn btn-ghost" routerLink="/personnel/new">Open Personnel Editor</button>
      </div>
    </div>
    <div class="search-bar">
      <input type="text" [(ngModel)]="searchTerm" (ngModelChange)="resetPage()" placeholder="Search..." />
    </div>
    <div class="card">
      <table>
        <thead>
          <tr>
            <th>Name</th><th>Job Title</th><th>Organization</th><th>Clearance</th><th>Email</th><th>Phone</th><th>Country</th><th>Status</th>
            <th *ngIf="userSvc.canWrite()">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let p of pagedFiltered()" (click)="openEditor(p.id)" style="cursor:pointer">
            <td><strong>{{ p.name }}</strong></td>
            <td>{{ p.rank }}</td>
            <td>{{ p.organization }}</td>
            <td><span [class]="p.clearanceLevel | classBadgeClass">{{ p.clearanceLevel }}</span></td>
            <td><a class="link-style" [href]="'mailto:' + (p.emailAddress || '')" (click)="$event.stopPropagation()" *ngIf="p.emailAddress">{{ p.emailAddress }}</a><span *ngIf="!p.emailAddress">—</span></td>
            <td><a class="link-style" [href]="'tel:' + (p.phone || '')" (click)="$event.stopPropagation()" *ngIf="p.phone">{{ p.phone }}</a><span *ngIf="!p.phone">—</span></td>
            <td><span class="link-style" (click)="openEditor(p.id); $event.stopPropagation()">{{ p.countryCode || '—' }}</span></td>
            <td><span [class]="p.isActive ? 'badge badge-active' : 'badge badge-inactive'">{{ p.isActive ? 'Active' : 'Inactive' }}</span></td>
            <td *ngIf="userSvc.canWrite()" style="display:flex;gap:6px;flex-wrap:wrap">
              <a class="btn btn-ghost btn-sm" [routerLink]="['/personnel/edit', p.id]" (click)="$event.stopPropagation()">Edit</a>
              <button class="btn btn-ghost btn-sm" (click)="$event.stopPropagation(); invite(p)" *ngIf="p.emailAddress">Invite</button>
              <button class="btn btn-ghost btn-sm" (click)="$event.stopPropagation(); viewReadIns(p)">Read-Ins</button>
              <button class="btn btn-danger btn-sm" (click)="$event.stopPropagation(); deactivate(p)">Deactivate</button>
            </td>
          </tr>
          <tr *ngIf="filtered().length === 0"><td colspan="9" class="empty">No personnel found</td></tr>
        </tbody>
      </table>
      <div class="modal-footer" *ngIf="totalPages() > 1">
        <button class="btn btn-ghost btn-sm" (click)="prevPage()" [disabled]="page() === 1">Previous</button>
        <span style="color:var(--text-muted)">Page {{ page() }} of {{ totalPages() }}</span>
        <button class="btn btn-ghost btn-sm" (click)="nextPage()" [disabled]="page() === totalPages()">Next</button>
      </div>
    </div>

    <!-- Read-Ins modal -->
    <div id="modal-overlay" *ngIf="modalPerson()" (click)="closeModal($event)">
      <div id="modal">
        <div class="modal-header">
          <h2>Read-Ins for {{ modalPerson()?.name }}</h2>
          <button id="modal-close" (click)="modalPerson.set(null)">&times;</button>
        </div>
        <table>
          <thead><tr><th>Project</th><th>Read In</th><th>Read Out</th><th>Auth By</th></tr></thead>
          <tbody>
            <tr *ngFor="let r of modalReadIns()">
              <td><code>{{ r.project?.codeWord }}</code>
                <span [class]="r.project?.classificationLevel | classBadgeClass">{{ r.project?.classificationLevel }}</span>
              </td>
              <td>{{ r.readInDate | fmtDate }}</td>
              <td>{{ r.readOutDate | fmtDate }}</td>
              <td>{{ r.authorizedBy }}</td>
            </tr>
            <tr *ngIf="modalReadIns().length === 0"><td colspan="4" class="empty">No read-ins</td></tr>
          </tbody>
        </table>
        <div class="modal-footer">
          <button class="btn btn-ghost" (click)="modalPerson.set(null)">Close</button>
        </div>
      </div>
    </div>
  `,
})
export class PersonnelComponent implements OnInit {
  list = signal<Personnel[]>([]);
  page = signal(1);
  readonly pageSize = 20;
  searchTerm = '';
  modalPerson = signal<Personnel | null>(null);
  modalReadIns = signal<ReadIn[]>([]);

  filtered(): Personnel[] {
    const q = this.searchTerm.toLowerCase();
    if (!q) return this.list();
    return this.list().filter(p =>
      [p.name, p.rank, p.organization, p.clearanceLevel, p.phone, p.emailAddress, p.countryCode].join(' ').toLowerCase().includes(q)
    );
  }

  pagedFiltered(): Personnel[] {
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
    private router: Router,
    public userSvc: UserService,
  ) { }

  openEditor(id: number): void {
    this.router.navigate(['/personnel/edit', id]);
  }

  async ngOnInit(): Promise<void> {
    await this.load();
  }

  async load(): Promise<void> {
    const data = await firstValueFrom(this.api.getPersonnel()).catch(() => [] as Personnel[]);
    this.list.set(data);
  }

  async deactivate(p: Personnel): Promise<void> {
    if (!confirm(`Deactivate ${p.name} and read them out of all active projects?`)) return;
    try {
      const readIns = await firstValueFrom(this.api.getPersonnelReadIns(p.id)).catch(() => [] as ReadIn[]);
      const active = readIns.filter(r => !r.readOutDate);
      for (const r of active) {
        await firstValueFrom(this.api.readOut(r.id, {
          authorizedBy: 'System (deactivation)',
          notes: 'Auto read-out due to personnel deactivation',
        }));
      }
      await firstValueFrom(this.api.deletePersonnel(p.id));
      this.toast.show(`Deactivated and read out of ${active.length} active project(s)`);
      await this.load();
    } catch (err: any) {
      this.toast.error(`Deactivation failed: ${err?.message ?? 'Unknown error'}`);
    }
  }

  async viewReadIns(p: Personnel): Promise<void> {
    const readIns = await firstValueFrom(this.api.getPersonnelReadIns(p.id)).catch(() => [] as ReadIn[]);
    this.modalReadIns.set(readIns);
    this.modalPerson.set(p);
  }

  async invite(p: Personnel): Promise<void> {
    if (!p.emailAddress) {
      this.toast.error('No email address available for this personnel');
      return;
    }
    try {
      await firstValueFrom(this.api.invite({ email: p.emailAddress, name: p.name }));
      this.toast.show(`Invitation sent to ${p.emailAddress}`);
    } catch (err: any) {
      this.toast.error(`Invite failed: ${err?.message ?? 'Unknown error'}`);
    }
  }

  closeModal(e: MouseEvent): void {
    if ((e.target as HTMLElement).id === 'modal-overlay') this.modalPerson.set(null);
  }
}
