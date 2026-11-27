import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NzIconDirective } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { NzMenuModule } from 'ng-zorro-antd/menu';

interface MenuItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NzLayoutModule,
    NzMenuModule,
    NzIconDirective,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly menu: MenuItem[] = [
    { path: '/', label: 'Kezdőlap', icon: 'home' },
    { path: '/andon', label: 'Andon tábla', icon: 'dashboard' },
    { path: '/selejt', label: 'Selejtrögzítés', icon: 'warning' },
    { path: '/muszakatadas', label: 'Műszakátadás', icon: 'swap' },
    { path: '/beallitasok', label: 'Beállítások', icon: 'setting' },
  ];
}
