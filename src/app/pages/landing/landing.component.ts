import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '@auth0/auth0-angular';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header>
      <div class="header-inner">
        <span class="logo">
          <img class="logo-mark" src="favicon-readin.svg" alt="Online Business SCIF icon" />
          <span>ONLINE BUSINESS SCIF</span>
        </span>
        <nav style="margin-left:auto; display:flex; gap:8px; align-items:center;">
          <a class="btn btn-ghost btn-sm" routerLink="/news">News</a>
          <button class="btn btn-primary" (click)="auth.loginWithRedirect()">Sign In</button>
        </nav>
      </div>
    </header>

    <main>
      <div class="page-title">Welcome</div>
      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <span class="card-title">What Is a SCIF?</span>
          </div>
          <p style="color:var(--text-muted); line-height:1.7;">
            A Sensitive Compartmented Information Facility (SCIF, pronounced "skiff") is a secure, accredited room or area used by U.S. intelligence, military, and government officials to store, discuss, and process Sensitive Compartmented Information (SCI). Designed to prevent eavesdropping and surveillance, SCIFs feature soundproofing, radio frequency (RF) shielding, and strict entry controls.
          </p>
        </section>

        <section class="card">
          <div class="card-header">
            <span class="card-title">A SCIF for Business</span>
          </div>
          <p style="color:var(--text-muted); line-height:1.7; margin-bottom:12px;">
            Today's businesses are online and distributed — employees spread across cities, time zones, and home offices. Physical meeting rooms sit empty while critical conversations happen across open channels with little control over who is listening.
          </p>
          <p style="color:var(--text-muted); line-height:1.7; margin-bottom:12px;">
            Unlike government and defense organizations, most businesses have no formal program to identify who has access to what information on a need-to-know basis. Sensitive strategy, financials, and personnel matters circulate freely with no record of who was in the room.
          </p>
          <p style="color:var(--text-muted); line-height:1.7;">
            The SCIF model solves this. When a meeting happens in a controlled room, access is deliberate — if you are cleared, you get in. If you are not, you don't. Online Business SCIF brings that same principle to distributed teams: every sensitive discussion has a defined roster, and every entry is tracked.
          </p>
        </section>

      </div>
    </main>
  `,
})
export class LandingComponent implements OnInit {
  constructor(public auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.auth.isAuthenticated$.subscribe(isAuth => {
      if (isAuth) this.router.navigate(['/dashboard']);
    });
  }
}
