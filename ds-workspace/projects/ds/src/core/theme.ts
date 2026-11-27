import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { NzConfigService } from 'ng-zorro-antd/core/config';

import { DS_CONFIG } from './ds-config';

export type DsThemeMode = 'light' | 'dark';

const DARK_LINK_ID = 'ds-dark-theme';

/**
 * Futás közbeni témaváltás: márkaszín és világos/sötét mód.
 *
 * - A márkaszínt az NG-Zorro CSS változós témája (`ng-zorro-antd.variable.css`) kezeli.
 * - A sötét módhoz az NG-Zorro sötét CSS-ét töltjük be, a saját tokenjeink pedig
 *   a `<html data-theme="dark">` attribútumra váltanak (ld. `styles/tokens.css`).
 */
@Injectable({ providedIn: 'root' })
export class DsTheme {
  private readonly config = inject(DS_CONFIG);
  private readonly nzConfig = inject(NzConfigService);
  private readonly document = inject(DOCUMENT);

  readonly mode = signal<DsThemeMode>('light');
  readonly primaryColor = signal(this.config.primaryColor);

  constructor() {
    effect(() => {
      this.nzConfig.set('theme', { primaryColor: this.primaryColor() });
    });

    effect(() => {
      const dark = this.mode() === 'dark';
      this.document.documentElement.dataset['theme'] = this.mode();
      this.toggleDarkStylesheet(dark);
    });
  }

  private toggleDarkStylesheet(enabled: boolean): void {
    const existing = this.document.getElementById(DARK_LINK_ID);
    if (!enabled) {
      existing?.remove();
      return;
    }
    if (!existing) {
      const link = this.document.createElement('link');
      link.id = DARK_LINK_ID;
      link.rel = 'stylesheet';
      link.href = this.config.darkThemeHref;
      this.document.head.appendChild(link);
    }
  }
}
