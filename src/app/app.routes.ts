import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'landing', pathMatch: 'full' },
  {
    path: 'landing',
    loadComponent: () => import('./pages/landing/landing.component').then(m => m.LandingComponent),
  },
  {
    path: 'news',
    loadComponent: () => import('./pages/news/news.component').then(m => m.NewsComponent),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard],
  },
  {
    path: 'personnel',
    loadComponent: () => import('./pages/personnel/personnel.component').then(m => m.PersonnelComponent),
    canActivate: [authGuard],
  },
  {
    path: 'personnel/edit/:id',
    loadComponent: () => import('./pages/personnel-editor/personnel-editor.component').then(m => m.PersonnelEditorComponent),
    canActivate: [authGuard],
  },
  {
    path: 'personnel/new',
    loadComponent: () => import('./pages/personnel-editor/personnel-editor.component').then(m => m.PersonnelEditorComponent),
    canActivate: [authGuard],
  },
  {
    path: 'projects',
    loadComponent: () => import('./pages/projects/projects.component').then(m => m.ProjectsComponent),
    canActivate: [authGuard],
  },
  {
    path: 'projects/edit/:id',
    loadComponent: () => import('./pages/project-editor/project-editor.component').then(m => m.ProjectEditorComponent),
    canActivate: [authGuard],
  },
  {
    path: 'projects/new',
    loadComponent: () => import('./pages/project-editor/project-editor.component').then(m => m.ProjectEditorComponent),
    canActivate: [authGuard],
  },
  {
    path: 'readins',
    loadComponent: () => import('./pages/readins/readins.component').then(m => m.ReadInsComponent),
    canActivate: [authGuard],
  },
  {
    path: 'readins/edit',
    loadComponent: () => import('./pages/readin-editor/readin-editor.component').then(m => m.ReadInEditorComponent),
    canActivate: [authGuard],
  },
  {
    path: 'readins/edit/:id',
    loadComponent: () => import('./pages/readin-editor/readin-editor.component').then(m => m.ReadInEditorComponent),
    canActivate: [authGuard],
  },
  {
    path: 'audit',
    loadComponent: () => import('./pages/audit/audit.component').then(m => m.AuditComponent),
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'dashboard' },
];
