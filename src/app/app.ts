import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { HeaderComponent } from './components/header/header.component';
import { ToastComponent } from './components/toast/toast.component';
import { UserService } from './services/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, ToastComponent],
  template: `
    <ng-container *ngIf="auth.isLoading$ | async; else ready">
      <div id="login-screen"><div class="login-card" style="text-align:center;color:var(--text-muted)">Loading…</div></div>
    </ng-container>
    <ng-template #ready>
      <ng-container *ngIf="auth.isAuthenticated$ | async">
        <app-header *ngIf="!isLandingRoute()" />
      </ng-container>
      <ng-container *ngIf="isLandingRoute(); else appPage">
        <router-outlet />
      </ng-container>
      <ng-template #appPage>
        <main>
          <router-outlet />
        </main>
      </ng-template>
      <app-toast />
    </ng-template>
  `,
})
export class AppComponent implements OnInit {
  constructor(public auth: AuthService, private user: UserService) {}

  isLandingRoute(): boolean {
    return location.pathname === '/landing' || location.pathname === '/';
  }

  ngOnInit(): void {
    this.auth.isAuthenticated$.subscribe(isAuth => {
      if (isAuth) this.user.load();
    });
  }
}
