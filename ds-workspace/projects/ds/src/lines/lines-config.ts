import { EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';

export interface LinesConfig {
  /** A gyártósorok állapotát adó végpont (JSON tömb, ld. `ProductionLineStatus`). */
  url: string;
  /** Automatikus frissítés gyakorisága ezredmásodpercben (0 = nincs). */
  refreshMs: number;
}

export const LINES_CONFIG = new InjectionToken<LinesConfig>('LINES_CONFIG', {
  providedIn: 'root',
  factory: () => ({ url: 'data/lines.json', refreshMs: 30_000 }),
});

/**
 * Konfigurálható közös service: minden alkalmazás a saját végpontját adja meg,
 * a service kódja ugyanaz marad.
 *
 * @example
 * providers: [provideLineDirectory({ url: '/api/lines', refreshMs: 10_000 })]
 */
export function provideLineDirectory(config: Partial<LinesConfig>): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: LINES_CONFIG, useValue: { url: 'data/lines.json', refreshMs: 30_000, ...config } },
  ]);
}
