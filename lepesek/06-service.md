# 6. lépés – Konfigurálható közös service és Andon tábla

> **Tag:** `step-06-service` · **Idő:** 4. sáv (14:40–16:10), kb. 15 perc
> **Változások:** `git diff step-05-validators step-06-service` · [GitHub összevetés](https://github.com/training360-trainings/Angular-architect-library/compare/step-05-validators...step-06-service)

## Cél

`@cherryapp/ds/lines`: `LINES_CONFIG` token + `provideLineDirectory()`, a `LineDirectory` `httpResource`-szal tölti a sorok állapotát. Ebből él az új Andon tábla (automatikus frissítéssel) és a Selejtrögzítés sorválasztója.

## Mit mondj el

- `InjectionToken` alapértékkel + `provideX(config)`: minden app a saját végpontját adja, a service kódja ugyanaz.
- `httpResource`: a válasz signal; `isLoading`, `error`, `reload()` beépítve.
- `autoRefresh()`: időzítő, amely a hívó komponens `DestroyRef`-jével áll le.
- Magyar szám-pipe-okhoz `LOCALE_ID` + `registerLocaleData` (1,3% és nem 1.3%).
- Élesben az ilyen service külön csomagba kerül, nem a design systembe.

## Parancsok

```shell
# a ds-workspace mappában
mkdir projects/ds/src/lines
mkdir projects/portal/public/data
mkdir projects/portal/src/app/pages/andon
```

## Fájlok

Sorrendben; `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő).

### új: `ds-workspace/projects/ds/src/lines/lines-config.ts`

```ts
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
```

### új: `ds-workspace/projects/ds/src/lines/line-directory.ts`

```ts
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
```

### új: `ds-workspace/projects/ds/src/lines/public-api.ts`

```ts
export * from './line-directory';
export * from './lines-config';
```

### módosítás: `ds-workspace/projects/ds/package.json`

```diff
@@ -20,4 +20,5 @@
     "./form-controls": "./src/form-controls/public-api.ts",
     "./validators": "./src/validators/public-api.ts",
+    "./lines": "./src/lines/public-api.ts",
     "./styles/tokens.css": "./styles/tokens.css"
   }
```

### új: `ds-workspace/projects/portal/public/data/lines.json`

```json
[
  { "code": "L01", "name": "Előszerelés", "status": "running", "target": 480, "produced": 312, "scrap": 4 },
  { "code": "L02", "name": "Megmunkálás", "status": "fault", "target": 360, "produced": 141, "scrap": 9 },
  { "code": "L03", "name": "Végszerelés", "status": "running", "target": 420, "produced": 298, "scrap": 2 },
  { "code": "L04", "name": "Tesztállomás", "status": "stopped", "target": 420, "produced": 260, "scrap": 11 },
  { "code": "L05", "name": "Csomagolás", "status": "maintenance", "target": 600, "produced": 405, "scrap": 0 }
]
```

### módosítás: `ds-workspace/projects/portal/src/app/app.config.ts`

```diff
@@ -1,8 +1,12 @@
-import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
+import { registerLocaleData } from '@angular/common';
+import localeHu from '@angular/common/locales/hu';
+import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
 import { provideHttpClient } from '@angular/common/http';
 import { provideRouter, withComponentInputBinding } from '@angular/router';
 import {
+  DashboardOutline,
   HomeOutline,
   PlayCircleOutline,
+  ReloadOutline,
   SettingOutline,
   SwapOutline,
@@ -10,10 +14,15 @@ import {
 } from '@ant-design/icons-angular/icons';
 import { provideDs } from '@cherryapp/ds/core';
+import { provideLineDirectory } from '@cherryapp/ds/lines';
 
 import { routes } from './app.routes';
 
+// Magyar szám- és dátumformátum a pipe-okhoz (pl. 1,3% és 1 250)
+registerLocaleData(localeHu);
+
 export const appConfig: ApplicationConfig = {
   providers: [
     provideBrowserGlobalErrorListeners(),
+    { provide: LOCALE_ID, useValue: 'hu' },
     provideRouter(routes, withComponentInputBinding()),
     provideHttpClient(),
@@ -21,6 +30,16 @@ export const appConfig: ApplicationConfig = {
     provideDs({
       primaryColor: '#0b5cad',
-      icons: [HomeOutline, WarningOutline, SwapOutline, SettingOutline, PlayCircleOutline],
+      icons: [
+        HomeOutline,
+        DashboardOutline,
+        WarningOutline,
+        SwapOutline,
+        SettingOutline,
+        PlayCircleOutline,
+        ReloadOutline,
+      ],
     }),
+    // Közös service saját végponttal (itt: statikus JSON a public/data mappából)
+    provideLineDirectory({ url: 'data/lines.json', refreshMs: 30_000 }),
   ],
 };
```

### új: `ds-workspace/projects/portal/src/app/pages/andon/andon.ts`

```ts
import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { DsButton } from '@cherryapp/ds/button';
import { LineDirectory, ProductionLineStatus } from '@cherryapp/ds/lines';
import { DsStatusBadge } from '@cherryapp/ds/status';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzProgressModule } from 'ng-zorro-antd/progress';

@Component({
  selector: 'app-andon',
  imports: [DecimalPipe, DsButton, DsStatusBadge, NzAlertModule, NzCardModule, NzProgressModule],
  template: `
    <div class="toolbar">
      <h1>Andon tábla</h1>
      <ds-button variant="secondary" icon="reload" [loading]="lines.loading()" (pressed)="lines.reload()">
        Frissítés
      </ds-button>
    </div>

    @if (lines.error()) {
      <nz-alert nzType="error" nzShowIcon nzMessage="A sorok állapota nem tölthető be." />
    }

    <div class="board">
      @for (line of lines.lines(); track line.code) {
        <nz-card [nzTitle]="line.code + ' – ' + line.name" [nzExtra]="badge">
          <ng-template #badge><ds-status-badge [status]="line.status" /></ng-template>

          <nz-progress
            [nzPercent]="completion(line)"
            [nzStatus]="line.status === 'fault' ? 'exception' : 'normal'"
          />
          <dl>
            <dt>Legyártva</dt>
            <dd>{{ line.produced | number }} / {{ line.target | number }} db</dd>
            <dt>Selejt</dt>
            <dd>{{ line.scrap }} db ({{ scrapRate(line) | number: '1.1-1' }}%)</dd>
          </dl>
        </nz-card>
      } @empty {
        @if (!lines.loading()) {
          <p>Nincs megjeleníthető sor.</p>
        }
      }
    </div>
  `,
  styles: `
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .board {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
      gap: var(--ds-space-3);
    }
    dl {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: var(--ds-space-1) var(--ds-space-3);
      margin: var(--ds-space-3) 0 0;
    }
    dt {
      color: var(--ds-color-text-muted);
    }
    dd {
      margin: 0;
      text-align: right;
    }
  `,
})
export class Andon {
  protected readonly lines = inject(LineDirectory);

  constructor() {
    // A csarnoki kijelzőn magától frissül; az oldal elhagyásakor leáll
    this.lines.autoRefresh();
  }

  protected completion(line: ProductionLineStatus): number {
    return line.target ? Math.round((line.produced / line.target) * 100) : 0;
  }

  protected scrapRate(line: ProductionLineStatus): number {
    return line.produced ? (line.scrap / line.produced) * 100 : 0;
  }
}
```

### módosítás: `ds-workspace/projects/portal/src/app/app.routes.ts`

```diff
@@ -7,4 +7,9 @@ export const routes: Routes = [
     loadComponent: () => import('./pages/home/home').then((m) => m.Home),
   },
+  {
+    path: 'andon',
+    title: 'Andon tábla – Gyártósor portál',
+    loadComponent: () => import('./pages/andon/andon').then((m) => m.Andon),
+  },
   {
     path: 'selejt',
```

### módosítás: `ds-workspace/projects/portal/src/app/app.ts`

```diff
@@ -20,4 +20,5 @@ export class App {
   protected readonly menu: MenuItem[] = [
     { path: '/', label: 'Kezdőlap', icon: 'home' },
+    { path: '/andon', label: 'Andon tábla', icon: 'dashboard' },
     { path: '/selejt', label: 'Selejtrögzítés', icon: 'warning' },
     { path: '/muszakatadas', label: 'Műszakátadás', icon: 'swap' },
```

### módosítás: `ds-workspace/projects/portal/src/app/data/production.ts`

```diff
@@ -1,16 +1,5 @@
 /** Kitalált gyár törzsadatai a demóhoz. */
 
-export interface ProductionLine {
-  code: string;
-  name: string;
-}
-
-export const LINES: readonly ProductionLine[] = [
-  { code: 'L01', name: 'Előszerelés' },
-  { code: 'L02', name: 'Megmunkálás' },
-  { code: 'L03', name: 'Végszerelés' },
-  { code: 'L04', name: 'Tesztállomás' },
-  { code: 'L05', name: 'Csomagolás' },
-];
+// A gyártósorok listája a @cherryapp/ds/lines LineDirectory service-ből jön (step-06).
 
 export interface DefectCode {
```

### módosítás: `ds-workspace/projects/portal/src/app/pages/scrap/scrap.ts`

```diff
@@ -1,7 +1,8 @@
-import { Component, signal } from '@angular/core';
+import { Component, inject, signal } from '@angular/core';
 import { FormField, FormRoot, form, max, maxLength, min, required } from '@angular/forms/signals';
 import { DsButton } from '@cherryapp/ds/button';
 import { DsLotNumberInput, DsQuantityInput } from '@cherryapp/ds/form-controls';
 import { DsFormField } from '@cherryapp/ds/form-field';
+import { LineDirectory } from '@cherryapp/ds/lines';
 import { lotMatchesLine, lotNumber, partNumber, workOrder } from '@cherryapp/ds/validators';
 import { NzFormModule } from 'ng-zorro-antd/form';
@@ -10,5 +11,5 @@ import { NzResultModule } from 'ng-zorro-antd/result';
 import { NzSelectModule } from 'ng-zorro-antd/select';
 
-import { DEFECT_CODES, LINES } from '../../data/production';
+import { DEFECT_CODES } from '../../data/production';
 
 export interface ScrapReport {
@@ -56,5 +57,6 @@ const EMPTY: ScrapReport = {
 })
 export class Scrap {
-  protected readonly lines = LINES;
+  /** A sorok listája a közös service-ből (ugyanaz, mint az Andon táblán). */
+  protected readonly lines = inject(LineDirectory).lines;
   protected readonly defectCodes = DEFECT_CODES;
 
```

### módosítás: `ds-workspace/projects/portal/src/app/pages/scrap/scrap.html`

```diff
@@ -16,5 +16,5 @@
       <ds-form-field label="Gyártósor" for="line" [field]="report.line">
         <nz-select nzId="line" nzPlaceHolder="Válasszon sort" [formField]="report.line">
-          @for (line of lines; track line.code) {
+          @for (line of lines(); track line.code) {
             <nz-option [nzValue]="line.code" [nzLabel]="line.code + ' – ' + line.name" />
           }
```

## Ellenőrzés

```shell
npm start
# Andon tábla: 5 kártya, állapotjelzővel és teljesítéssel; a „Frissítés” gomb újratölt
# Selejtrögzítés: a sorválasztó listája a lines.json-ból jön
```

## Ha elakad

- Üres Andon tábla → a `lines.json` a `projects/portal/public/data/` alatt legyen (az `assets` innen másol).

## Lemaradás esetén

```shell
git stash
git checkout step-06-service
cd ds-workspace
npm install
```

