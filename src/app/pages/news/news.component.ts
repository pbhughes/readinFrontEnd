import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header>
      <div class="header-inner">
        <span class="logo">
          <img class="logo-mark" src="favicon-readin.svg" alt="Online Business SCIF icon" />
          <span>ONLINE BUSINESS SCIF</span>
        </span>
        <nav>
          <a class="nav-btn" routerLink="/landing">Home</a>
        </nav>
      </div>
    </header>

    <main>
      <div class="page-title">Recent News</div>
      <div style="display:grid; gap:12px; max-width:720px;">
        <article style="background:var(--surface2); border:1px solid var(--border); border-radius:var(--radius); padding:12px;">
          <div style="font-size:12px; color:var(--text-muted); margin-bottom:6px;">Mar 29, 2026</div>
          <div style="font-weight:600; margin-bottom:6px;">Landing Experience Updated</div>
          <div style="color:var(--text-muted);">Public-facing overview and sign-in entrypoint added for first-time visitors.</div>
        </article>
        <article style="background:var(--surface2); border:1px solid var(--border); border-radius:var(--radius); padding:12px;">
          <div style="font-size:12px; color:var(--text-muted); margin-bottom:6px;">Mar 25, 2026</div>
          <div style="font-weight:600; margin-bottom:6px;">Audit Filtering Improvements</div>
          <div style="color:var(--text-muted);">Action-based filtering and newest-first display delivered for quicker reviews.</div>
        </article>
        <article style="background:var(--surface2); border:1px solid var(--border); border-radius:var(--radius); padding:12px;">
          <div style="font-size:12px; color:var(--text-muted); margin-bottom:6px;">Mar 20, 2026</div>
          <div style="font-weight:600; margin-bottom:6px;">Workflow Enhancements</div>
          <div style="color:var(--text-muted);">Personnel, projects, and read-ins pages updated with stronger navigation and actions.</div>
        </article>
      </div>
    </main>
  `,
})
export class NewsComponent {}
