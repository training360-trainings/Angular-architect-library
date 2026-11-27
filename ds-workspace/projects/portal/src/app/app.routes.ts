import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Kezdőlap – Gyártósor portál',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'selejt',
    title: 'Selejtrögzítés – Gyártósor portál',
    loadComponent: () => import('./pages/scrap/scrap').then((m) => m.Scrap),
  },
  {
    path: 'muszakatadas',
    title: 'Műszakátadás – Gyártósor portál',
    loadComponent: () => import('./pages/handover/handover').then((m) => m.HandoverPage),
  },
  {
    path: 'beallitasok',
    title: 'Beállítások – Gyártósor portál',
    loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
  },
  { path: '**', redirectTo: '' },
];
