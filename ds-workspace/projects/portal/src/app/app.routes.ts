import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Kezdőlap – Gyártósor portál',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'beallitasok',
    title: 'Beállítások – Gyártósor portál',
    loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
  },
  { path: '**', redirectTo: '' },
];
