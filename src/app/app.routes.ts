import { Routes } from '@angular/router';

import { adminGuard, authGuard, guestGuard } from './core/guards/auth-guard';

// Pages are lazy-loaded: each one (and heavy libraries like FullCalendar and
// Chart.js) is downloaded only when the user opens it, so the first load stays small.
export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardComponent),
    canActivate: [authGuard],
  },
  {
    path: 'tasks',
    loadComponent: () => import('./pages/tasks/tasks').then((m) => m.TasksComponent),
    canActivate: [authGuard],
  },
  {
    path: 'calendar',
    loadComponent: () => import('./pages/calendar/calendar').then((m) => m.CalendarComponent),
    canActivate: [authGuard],
  },
  {
    path: 'settings',
    loadComponent: () => import('./pages/settings/settings').then((m) => m.SettingsComponent),
    canActivate: [authGuard],
  },
  {
    path: 'labels',
    loadComponent: () => import('./pages/labels/labels').then((m) => m.LabelsComponent),
    canActivate: [authGuard, adminGuard],
  },

  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: '**', redirectTo: 'dashboard' },
];
