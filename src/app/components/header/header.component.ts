import { Component, signal, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '@auth0/auth0-angular';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header>
      <div class="header-inner">
        <span class="logo">
          <img class="logo-mark" src="favicon-readin.svg" alt="Online Business SCIF icon" />
          <span>ONLINE BUSINESS SCIF</span>
        </span>
        <nav>
          <a class="nav-btn" routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a class="nav-btn" routerLink="/personnel" routerLinkActive="active">Personnel</a>
          <a class="nav-btn" routerLink="/projects" routerLinkActive="active">Projects</a>
          <a class="nav-btn" routerLink="/readins" routerLinkActive="active">Read-Ins</a>
          <a class="nav-btn" routerLink="/audit" routerLinkActive="active">Audit Log</a>
        </nav>
        <div class="user-info">
          <span id="user-role-badge">
            <span *ngIf="userSvc.canWrite()" class="badge badge-ts">Admin</span>
            <span *ngIf="!userSvc.canWrite()" class="badge badge-active">Viewer</span>
          </span>
          <div class="user-menu-wrap">
            <button class="btn btn-ghost btn-sm" (click)="toggleMenu($event)" [attr.aria-expanded]="menuOpen()">
              {{ (auth.user$ | async)?.name || (auth.user$ | async)?.email || 'User' }}
            </button>
            <div class="user-claims-menu" *ngIf="menuOpen()" role="menu">
              <div class="claims-title">OpenID/Profile Claims</div>
              <div *ngIf="userSvc.userInfo()?.phone_number" class="claim-row phone-claim">
                <span class="claim-key">phone_number</span>
                <span class="claim-val">{{ userSvc.userInfo()?.phone_number }}</span>
              </div>
              <div *ngIf="userSvc.getRoles().length > 0" class="claim-row">
                <span class="claim-key">roles</span>
                <span class="claim-val">{{ userSvc.getRoles().join(', ') }}</span>
              </div>
              <ng-container *ngIf="userSvc.getProfileClaims().length > 0; else noClaims">
                <div class="claim-row" *ngFor="let claim of userSvc.getProfileClaims()">
                  <span class="claim-key">{{ claim[0] }}</span>
                  <span class="claim-val">{{ claim[1] }}</span>
                </div>
              </ng-container>
              <ng-template #noClaims>
                <div class="claim-row"><span class="claim-val">No claims available</span></div>
              </ng-template>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" (click)="auth.logout({ logoutParams: { returnTo: origin } })">
            Sign out
          </button>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  menuOpen = signal(false);
  origin = window.location.origin;

  constructor(public auth: AuthService, public userSvc: UserService) { }

  toggleMenu(e: Event): void {
    e.stopPropagation();
    this.menuOpen.update(v => !v);
  }

  @HostListener('document:click')
  closeMenu(): void { this.menuOpen.set(false); }
}
