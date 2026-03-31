import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { AuditLog } from '../../models/models';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-title">Audit Log</div>
    <div class="search-bar" style="align-items:center">
      <button class="btn btn-sm" [class.btn-primary]="!selectedAction" [class.btn-ghost]="!!selectedAction" (click)="setActionFilter('')">
        All Actions
      </button>
      <button
        *ngFor="let action of actionOptions"
        class="btn btn-sm"
        [class.btn-primary]="selectedAction === action"
        [class.btn-ghost]="selectedAction !== action"
        (click)="setActionFilter(action)">
        {{ action }}
      </button>
    </div>
    <p *ngIf="loading()" style="color:var(--text-muted)">Loading...</p>
    <div class="card" *ngIf="!loading()">
      <table>
        <thead><tr><th>Timestamp</th><th>Action</th><th>Entity</th><th>Performed By</th><th>Details</th></tr></thead>
        <tbody>
          <tr *ngFor="let l of pagedLogs()">
            <td style="white-space:nowrap;color:var(--text-muted)">{{ l.timestamp | date:'medium' }}</td>
            <td><span [class]="actionClass(l.action)">{{ l.action }}</span></td>
            <td><code>{{ l.entityType }} #{{ l.entityId }}</code></td>
            <td>{{ l.performedBy }}</td>
            <td style="color:var(--text-muted)">{{ l.details }}</td>
          </tr>
          <tr *ngIf="logs().length === 0"><td colspan="5" class="empty">No entries</td></tr>
        </tbody>
      </table>
      <div class="modal-footer" *ngIf="auditTotalPages() > 1">
        <button class="btn btn-ghost btn-sm" (click)="auditPrevPage()" [disabled]="auditPage() === 1">Previous</button>
        <span style="color:var(--text-muted)">Page {{ auditPage() }} of {{ auditTotalPages() }}</span>
        <button class="btn btn-ghost btn-sm" (click)="auditNextPage()" [disabled]="auditPage() === auditTotalPages()">Next</button>
      </div>
    </div>
  `,
})
export class AuditComponent implements OnInit {
  loading = signal(true);
  logs = signal<AuditLog[]>([]);
  auditPage = signal(1);
  readonly pageSize = 20;
  selectedAction = '';
  actionOptions: string[] = [];

  private readonly actionColors: Record<string, string> = {
    READ_IN: 'badge badge-active',
    READ_OUT: 'badge badge-inactive',
    CREATE: 'badge badge-sci',
    UPDATE: 'badge badge-ts',
    DEACTIVATE: 'badge badge-inactive',
  };

  constructor(private api: ApiService) {}

  async ngOnInit(): Promise<void> {
    await this.loadActionOptions();
    await this.loadLogs();
  }

  async setActionFilter(action: string): Promise<void> {
    this.selectedAction = action;
    this.auditPage.set(1);
    await this.loadLogs();
  }

  private async loadActionOptions(): Promise<void> {
    const allLogs = await firstValueFrom(this.api.getAuditLogs()).catch(() => [] as AuditLog[]);
    this.actionOptions = [...new Set(allLogs.map(l => (l.action ?? '').trim()).filter(Boolean))].sort();
    if (this.selectedAction && !this.actionOptions.includes(this.selectedAction)) {
      this.selectedAction = '';
    }
  }

  private async loadLogs(): Promise<void> {
    this.loading.set(true);
    const data = await firstValueFrom(
      this.selectedAction ? this.api.getAuditLogsByAction(this.selectedAction) : this.api.getAuditLogs()
    ).catch(() => [] as AuditLog[]);
    this.logs.set(this.sortByNewest(data));
    this.loading.set(false);
  }

  private sortByNewest(data: AuditLog[]): AuditLog[] {
    return [...data].sort((a, b) => {
      const at = new Date(a.timestamp).getTime();
      const bt = new Date(b.timestamp).getTime();
      return bt - at;
    });
  }

  actionClass(action: string): string {
    return this.actionColors[action] ?? 'badge badge-sci';
  }

  pagedLogs(): AuditLog[] {
    const start = (this.auditPage() - 1) * this.pageSize;
    return this.logs().slice(start, start + this.pageSize);
  }

  auditTotalPages(): number {
    return Math.max(1, Math.ceil(this.logs().length / this.pageSize));
  }

  auditPrevPage(): void {
    if (this.auditPage() > 1) this.auditPage.set(this.auditPage() - 1);
  }

  auditNextPage(): void {
    if (this.auditPage() < this.auditTotalPages()) this.auditPage.set(this.auditPage() + 1);
  }
}
