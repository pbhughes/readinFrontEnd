import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import { Personnel, PersonnelDto } from '../../models/models';
import { ReadIn } from '../../models/models';
import { FmtDatePipe, ClassBadgeClassPipe } from '../../pipes/pipes';

const CLEARANCE_LEVELS = ['None', 'Secret', 'Top Secret', 'Top Secret / SCI', 'Top Secret / SAR', 'Q Clearance', 'L Clearance'];

const COUNTRIES = [
  { name: 'United States', code: 'US' },
  { name: 'Afghanistan', code: 'AF' }, { name: 'Albania', code: 'AL' }, { name: 'Algeria', code: 'DZ' }, { name: 'Andorra', code: 'AD' },
  { name: 'Angola', code: 'AO' }, { name: 'Antigua and Barbuda', code: 'AG' }, { name: 'Argentina', code: 'AR' }, { name: 'Armenia', code: 'AM' },
  { name: 'Australia', code: 'AU' }, { name: 'Austria', code: 'AT' }, { name: 'Azerbaijan', code: 'AZ' }, { name: 'Bahamas', code: 'BS' },
  { name: 'Bahrain', code: 'BH' }, { name: 'Bangladesh', code: 'BD' }, { name: 'Barbados', code: 'BB' }, { name: 'Belarus', code: 'BY' },
  { name: 'Belgium', code: 'BE' }, { name: 'Belize', code: 'BZ' }, { name: 'Benin', code: 'BJ' }, { name: 'Bhutan', code: 'BT' },
  { name: 'Bolivia', code: 'BO' }, { name: 'Bosnia and Herzegovina', code: 'BA' }, { name: 'Botswana', code: 'BW' }, { name: 'Brazil', code: 'BR' },
  { name: 'Brunei', code: 'BN' }, { name: 'Bulgaria', code: 'BG' }, { name: 'Burkina Faso', code: 'BF' }, { name: 'Burundi', code: 'BI' },
  { name: 'Cambodia', code: 'KH' }, { name: 'Cameroon', code: 'CM' }, { name: 'Canada', code: 'CA' }, { name: 'Cape Verde', code: 'CV' },
  { name: 'Central African Republic', code: 'CF' }, { name: 'Chad', code: 'TD' }, { name: 'Chile', code: 'CL' }, { name: 'China', code: 'CN' },
  { name: 'Colombia', code: 'CO' }, { name: 'Comoros', code: 'KM' }, { name: 'Congo', code: 'CG' }, { name: 'Costa Rica', code: 'CR' },
  { name: 'Croatia', code: 'HR' }, { name: 'Cuba', code: 'CU' }, { name: 'Cyprus', code: 'CY' }, { name: 'Czech Republic', code: 'CZ' },
  { name: 'Denmark', code: 'DK' }, { name: 'Djibouti', code: 'DJ' }, { name: 'Dominica', code: 'DM' }, { name: 'Dominican Republic', code: 'DO' },
  { name: 'Ecuador', code: 'EC' }, { name: 'Egypt', code: 'EG' }, { name: 'El Salvador', code: 'SV' }, { name: 'Equatorial Guinea', code: 'GQ' },
  { name: 'Eritrea', code: 'ER' }, { name: 'Estonia', code: 'EE' }, { name: 'Eswatini', code: 'SZ' }, { name: 'Ethiopia', code: 'ET' },
  { name: 'Fiji', code: 'FJ' }, { name: 'Finland', code: 'FI' }, { name: 'France', code: 'FR' }, { name: 'Gabon', code: 'GA' },
  { name: 'Gambia', code: 'GM' }, { name: 'Georgia', code: 'GE' }, { name: 'Germany', code: 'DE' }, { name: 'Ghana', code: 'GH' },
  { name: 'Greece', code: 'GR' }, { name: 'Grenada', code: 'GD' }, { name: 'Guatemala', code: 'GT' }, { name: 'Guinea', code: 'GN' },
  { name: 'Guinea-Bissau', code: 'GW' }, { name: 'Guyana', code: 'GY' }, { name: 'Haiti', code: 'HT' }, { name: 'Honduras', code: 'HN' },
  { name: 'Hungary', code: 'HU' }, { name: 'Iceland', code: 'IS' }, { name: 'India', code: 'IN' }, { name: 'Indonesia', code: 'ID' },
  { name: 'Iran', code: 'IR' }, { name: 'Iraq', code: 'IQ' }, { name: 'Ireland', code: 'IE' }, { name: 'Israel', code: 'IL' },
  { name: 'Italy', code: 'IT' }, { name: 'Jamaica', code: 'JM' }, { name: 'Japan', code: 'JP' }, { name: 'Jordan', code: 'JO' },
  { name: 'Kazakhstan', code: 'KZ' }, { name: 'Kenya', code: 'KE' }, { name: 'Kiribati', code: 'KI' }, { name: 'Kosovo', code: 'XK' },
  { name: 'Kuwait', code: 'KW' }, { name: 'Kyrgyzstan', code: 'KG' }, { name: 'Laos', code: 'LA' }, { name: 'Latvia', code: 'LV' },
  { name: 'Lebanon', code: 'LB' }, { name: 'Lesotho', code: 'LS' }, { name: 'Liberia', code: 'LR' }, { name: 'Libya', code: 'LY' },
  { name: 'Liechtenstein', code: 'LI' }, { name: 'Lithuania', code: 'LT' }, { name: 'Luxembourg', code: 'LU' }, { name: 'Madagascar', code: 'MG' },
  { name: 'Malawi', code: 'MW' }, { name: 'Malaysia', code: 'MY' }, { name: 'Maldives', code: 'MV' }, { name: 'Mali', code: 'ML' },
  { name: 'Malta', code: 'MT' }, { name: 'Marshall Islands', code: 'MH' }, { name: 'Mauritania', code: 'MR' }, { name: 'Mauritius', code: 'MU' },
  { name: 'Mexico', code: 'MX' }, { name: 'Micronesia', code: 'FM' }, { name: 'Moldova', code: 'MD' }, { name: 'Monaco', code: 'MC' },
  { name: 'Mongolia', code: 'MN' }, { name: 'Montenegro', code: 'ME' }, { name: 'Morocco', code: 'MA' }, { name: 'Mozambique', code: 'MZ' },
  { name: 'Myanmar', code: 'MM' }, { name: 'Namibia', code: 'NA' }, { name: 'Nauru', code: 'NR' }, { name: 'Nepal', code: 'NP' },
  { name: 'Netherlands', code: 'NL' }, { name: 'New Zealand', code: 'NZ' }, { name: 'Nicaragua', code: 'NI' }, { name: 'Niger', code: 'NE' },
  { name: 'Nigeria', code: 'NG' }, { name: 'North Korea', code: 'KP' }, { name: 'North Macedonia', code: 'MK' }, { name: 'Norway', code: 'NO' },
  { name: 'Oman', code: 'OM' }, { name: 'Pakistan', code: 'PK' }, { name: 'Palau', code: 'PW' }, { name: 'Palestine', code: 'PS' },
  { name: 'Panama', code: 'PA' }, { name: 'Papua New Guinea', code: 'PG' }, { name: 'Paraguay', code: 'PY' }, { name: 'Peru', code: 'PE' },
  { name: 'Philippines', code: 'PH' }, { name: 'Poland', code: 'PL' }, { name: 'Portugal', code: 'PT' }, { name: 'Qatar', code: 'QA' },
  { name: 'Romania', code: 'RO' }, { name: 'Russia', code: 'RU' }, { name: 'Rwanda', code: 'RW' }, { name: 'Saint Kitts and Nevis', code: 'KN' },
  { name: 'Saint Lucia', code: 'LC' }, { name: 'Saint Vincent and the Grenadines', code: 'VC' }, { name: 'Samoa', code: 'WS' }, { name: 'San Marino', code: 'SM' },
  { name: 'Sao Tome and Principe', code: 'ST' }, { name: 'Saudi Arabia', code: 'SA' }, { name: 'Senegal', code: 'SN' }, { name: 'Serbia', code: 'RS' },
  { name: 'Seychelles', code: 'SC' }, { name: 'Sierra Leone', code: 'SL' }, { name: 'Singapore', code: 'SG' }, { name: 'Slovakia', code: 'SK' },
  { name: 'Slovenia', code: 'SI' }, { name: 'Solomon Islands', code: 'SB' }, { name: 'Somalia', code: 'SO' }, { name: 'South Africa', code: 'ZA' },
  { name: 'South Korea', code: 'KR' }, { name: 'South Sudan', code: 'SS' }, { name: 'Spain', code: 'ES' }, { name: 'Sri Lanka', code: 'LK' },
  { name: 'Sudan', code: 'SD' }, { name: 'Suriname', code: 'SR' }, { name: 'Sweden', code: 'SE' }, { name: 'Switzerland', code: 'CH' },
  { name: 'Syria', code: 'SY' }, { name: 'Taiwan', code: 'TW' }, { name: 'Tajikistan', code: 'TJ' }, { name: 'Tanzania', code: 'TZ' },
  { name: 'Thailand', code: 'TH' }, { name: 'Timor-Leste', code: 'TL' }, { name: 'Togo', code: 'TG' }, { name: 'Tonga', code: 'TO' },
  { name: 'Trinidad and Tobago', code: 'TT' }, { name: 'Tunisia', code: 'TN' }, { name: 'Turkey', code: 'TR' }, { name: 'Turkmenistan', code: 'TM' },
  { name: 'Tuvalu', code: 'TV' }, { name: 'Uganda', code: 'UG' }, { name: 'Ukraine', code: 'UA' }, { name: 'United Arab Emirates', code: 'AE' },
  { name: 'United Kingdom', code: 'GB' }, { name: 'Uruguay', code: 'UY' }, { name: 'Uzbekistan', code: 'UZ' },
  { name: 'Vanuatu', code: 'VU' }, { name: 'Vatican City', code: 'VA' }, { name: 'Venezuela', code: 'VE' }, { name: 'Vietnam', code: 'VN' },
  { name: 'Yemen', code: 'YE' }, { name: 'Zambia', code: 'ZM' }, { name: 'Zimbabwe', code: 'ZW' },
];

@Component({
  selector: 'app-personnel-editor',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, FmtDatePipe, ClassBadgeClassPipe],
  template: `
    <style>
      .email-link { color: var(--accent); text-decoration: underline; cursor: pointer; }
      .email-link:focus { color: var(--text); }
    </style>
    <div class="page-title">
      Personnel Editor
      <div style="display:flex;gap:8px">
        <button class="btn btn-ghost" routerLink="/personnel">Back to Personnel</button>
        <button class="btn btn-primary" (click)="newRecord()">+ New</button>
      </div>
    </div>
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <span class="card-title">{{ editing() ? 'Edit Personnel Record' : 'Create Personnel Record' }}</span>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Name</label><input [(ngModel)]="form.name" /></div>
          <div class="form-group"><label>Job Title</label><input [(ngModel)]="form.rank" /></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Organization</label><input [(ngModel)]="form.organization" /></div>
          <div class="form-group"><label>Clearance Level</label>
            <select [(ngModel)]="form.clearanceLevel">
              <option *ngFor="let l of clearanceLevels" [value]="l">{{ l }}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Country Code</label>
            <select [(ngModel)]="form.countryCode">
              <option value="">— Select a country —</option>
              <option *ngFor="let c of countries" [value]="c.code">{{ c.name }} ({{ c.code }})</option>
            </select>
          </div>
          <div class="form-group"><label>Phone</label><input [(ngModel)]="form.phone" placeholder="+1-555-0123" /></div>
        </div>
        <div class="form-group"><label>Email Address</label><input type="email" [(ngModel)]="form.emailAddress" placeholder="user@example.com" class="email-link" /></div>
        <div class="modal-footer">
          <button class="btn btn-ghost" routerLink="/personnel">Cancel</button>
          <button class="btn btn-primary" (click)="save()">{{ editing() ? 'Save Changes' : 'Create Personnel' }}</button>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="card-title">Active Read-Ins ({{ activeReadIns().length }})</span></div>
        <table *ngIf="editing()">
          <thead><tr><th>Project</th><th>Read In Date</th><th>Authorized By</th><th>Notes</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let r of pagedActiveReadIns()">
              <td>
                <strong>{{ r.project?.codeWord || '—' }}</strong><br>
                <span [class]="r.project?.classificationLevel | classBadgeClass">{{ r.project?.classificationLevel || '—' }}</span>
              </td>
              <td>{{ r.readInDate | fmtDate }}</td>
              <td>{{ r.authorizedBy || '—' }}</td>
              <td>{{ r.notes || '—' }}</td>
              <td><button class="btn btn-warning btn-sm" (click)="readOut(r)">Read Out</button></td>
            </tr>
            <tr *ngIf="activeReadIns().length === 0"><td colspan="5" class="empty">No active read-ins</td></tr>
          </tbody>
        </table>
        <div class="modal-footer" *ngIf="activeTotalPages() > 1">
          <button class="btn btn-ghost btn-sm" (click)="activePrevPage()" [disabled]="activePage() === 1">Previous</button>
          <span style="color:var(--text-muted)">Page {{ activePage() }} of {{ activeTotalPages() }}</span>
          <button class="btn btn-ghost btn-sm" (click)="activeNextPage()" [disabled]="activePage() === activeTotalPages()">Next</button>
        </div>
        <p *ngIf="!editing()" style="color:var(--text-muted)">No active read-ins (save a new record to view)</p>
      </div>
    </div>
  `,
})
export class PersonnelEditorComponent implements OnInit {
  editing = signal(false);
  activeReadIns = signal<ReadIn[]>([]);
  activePage = signal(1);
  readonly pageSize = 20;
  clearanceLevels = CLEARANCE_LEVELS;
  countries = COUNTRIES;
  form: PersonnelDto = { name: '', rank: '', organization: '', clearanceLevel: 'Secret', phone: '', countryCode: '', emailAddress: '' };
  private personId: number | null = null;

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    const [person, readIns] = await Promise.all([
      id ? firstValueFrom(this.api.getPersonnelById(+id)).catch(() => null) : Promise.resolve(null),
      id ? firstValueFrom(this.api.getPersonnelReadIns(+id)).catch(() => [] as ReadIn[]) : Promise.resolve([] as ReadIn[]),
    ]);
    this.activeReadIns.set(readIns.filter(r => !r.readOutDate));
    this.activePage.set(1);
    if (person) {
      this.personId = person.id;
      this.form = {
        name: person.name,
        rank: person.rank,
        organization: person.organization,
        clearanceLevel: person.clearanceLevel,
        phone: person.phone,
        countryCode: person.countryCode,
        emailAddress: person.emailAddress,
      };
      this.editing.set(true);
    }
  }

  async readOut(readIn: ReadIn): Promise<void> {
    if (!this.personId) return;
    if (!confirm(`Read out this person from ${readIn.project?.codeWord || 'this project'}?`)) return;
    try {
      await firstValueFrom(this.api.readOut(readIn.id, {
        authorizedBy: 'System (personnel editor)',
        notes: 'Manual read-out from Personnel Editor',
      }));
      await this.reloadActiveReadIns(this.personId);
      this.toast.show('Read-out complete');
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Read-out failed');
    }
  }

  private async reloadActiveReadIns(personId: number): Promise<void> {
    const readIns = await firstValueFrom(this.api.getPersonnelReadIns(personId)).catch(() => [] as ReadIn[]);
    this.activeReadIns.set(readIns.filter(r => !r.readOutDate));
    this.activePage.set(1);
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

  newRecord(): void {
    this.router.navigate(['/personnel/new']);
  }

  async save(): Promise<void> {
    try {
      if (this.editing() && this.personId) {
        await firstValueFrom(this.api.updatePersonnel(this.personId, this.form));
        this.toast.show('Personnel updated');
      } else {
        await firstValueFrom(this.api.createPersonnel(this.form));
        this.toast.show('Personnel created');
      }
      this.router.navigate(['/personnel']);
    } catch (err: any) {
      this.toast.error(err?.message ?? 'Save failed');
    }
  }
}
