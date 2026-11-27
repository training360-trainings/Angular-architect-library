import { DestroyRef, Injectable, computed, inject } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { DsStatus } from '@cherryapp/ds/status';

import { LINES_CONFIG } from './lines-config';

export interface ProductionLineStatus {
  code: string;
  name: string;
  status: DsStatus;
  /** Műszakcél (db). */
  target: number;
  /** Eddig legyártott (db). */
  produced: number;
  /** Eddigi selejt (db). */
  scrap: number;
}

/**
 * Gyártósorok listája és állapota.
 *
 * `httpResource`-szal tölti a végpontot; az eredmény signal, így a komponensek
 * `computed()` segítségével reagálhatnak rá. Hiba vagy töltés közben üres lista.
 */
@Injectable({ providedIn: 'root' })
export class LineDirectory {
  private readonly config = inject(LINES_CONFIG);

  private readonly resource = httpResource<ProductionLineStatus[]>(() => this.config.url, {
    defaultValue: [],
  });

  readonly lines = this.resource.value;
  readonly loading = this.resource.isLoading;
  readonly error = this.resource.error;
  readonly refreshMs = this.config.refreshMs;

  /** Kódonként kereshető térkép (`L03` → sor). */
  private readonly byCodeMap = computed(
    () => new Map(this.lines().map((line) => [line.code, line] as const)),
  );

  byCode(code: string): ProductionLineStatus | undefined {
    return this.byCodeMap().get(code);
  }

  reload(): void {
    this.resource.reload();
  }

  /**
   * Automatikus frissítés, amíg a hívó komponens él (injektálási kontextusban kell hívni,
   * pl. konstruktorban vagy mezőinicializálóban).
   */
  autoRefresh(): void {
    if (!this.refreshMs) {
      return;
    }
    const timer = setInterval(() => this.reload(), this.refreshMs);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
