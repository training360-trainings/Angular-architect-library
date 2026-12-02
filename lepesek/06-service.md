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

## Parancsok (a fájlok előtt)

```shell
# a ds-workspace mappában
mkdir projects/ds/src/lines
mkdir projects/portal/public/data
npx ng g c pages/andon --project portal --inline-template --inline-style --skip-tests
```

## Fájlok

Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.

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

Teljes új tartalom (ezzel felülírható a fájl):

```json
{
  "name": "@cherryapp/ds",
  "version": "0.1.0",
  "description": "Gyártósori design system – NG-Zorro alapú Angular komponensek (képzési példa)",
  "license": "MIT",
  "peerDependencies": {
    "@angular/common": "^22.3.0",
    "@angular/core": "^22.3.0",
    "@angular/forms": "^22.3.0",
    "@ant-design/icons-angular": "^22.0.0",
    "ng-zorro-antd": "^22.2.1"
  },
  "sideEffects": false,
  "exports": {
    ".": "./src/public-api.ts",
    "./core": "./src/core/public-api.ts",
    "./button": "./src/button/public-api.ts",
    "./form-field": "./src/form-field/public-api.ts",
    "./status": "./src/status/public-api.ts",
    "./form-controls": "./src/form-controls/public-api.ts",
    "./validators": "./src/validators/public-api.ts",
    "./lines": "./src/lines/public-api.ts",
    "./styles/tokens.css": "./styles/tokens.css"
  }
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

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { registerLocaleData } from '@angular/common';
import localeHu from '@angular/common/locales/hu';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import {
  DashboardOutline,
  HomeOutline,
  PlayCircleOutline,
  ReloadOutline,
  SettingOutline,
  SwapOutline,
  WarningOutline,
} from '@ant-design/icons-angular/icons';
import { provideDs } from '@cherryapp/ds/core';
import { provideLineDirectory } from '@cherryapp/ds/lines';

import { routes } from './app.routes';

// Magyar szám- és dátumformátum a pipe-okhoz (pl. 1,3% és 1 250)
registerLocaleData(localeHu);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'hu' },
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    // Design system: NG-Zorro téma, magyar nyelv, ikonok, hibaüzenetek – egy helyen
    provideDs({
      primaryColor: '#0b5cad',
      icons: [
        HomeOutline,
        DashboardOutline,
        WarningOutline,
        SwapOutline,
        SettingOutline,
        PlayCircleOutline,
        ReloadOutline,
      ],
    }),
    // Közös service saját végponttal (itt: statikus JSON a public/data mappából)
    provideLineDirectory({ url: 'data/lines.json', refreshMs: 30_000 }),
  ],
};
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/pages/andon/andon.ts`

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

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Kezdőlap – Gyártósor portál',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'andon',
    title: 'Andon tábla – Gyártósor portál',
    loadComponent: () => import('./pages/andon/andon').then((m) => m.Andon),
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

Teljes új tartalom (ezzel felülírható a fájl):

```ts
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
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NzLayoutModule, NzMenuModule, NzIconDirective],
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

Teljes új tartalom (ezzel felülírható a fájl):

```ts
/** Kitalált gyár törzsadatai a demóhoz. */

// A gyártósorok listája a @cherryapp/ds/lines LineDirectory service-ből jön (step-06).

export interface DefectCode {
  code: string;
  label: string;
}

export const DEFECT_CODES: readonly DefectCode[] = [
  { code: 'SCRATCH', label: 'Karcolás, felületi hiba' },
  { code: 'DIMENSION', label: 'Méreteltérés' },
  { code: 'LEAK', label: 'Tömítetlenség' },
  { code: 'MISSING', label: 'Hiányzó alkatrész' },
  { code: 'OTHER', label: 'Egyéb (megjegyzésben)' },
];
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

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, max, maxLength, min, required } from '@angular/forms/signals';
import { DsButton } from '@cherryapp/ds/button';
import { DsLotNumberInput, DsQuantityInput } from '@cherryapp/ds/form-controls';
import { DsFormField } from '@cherryapp/ds/form-field';
import { LineDirectory } from '@cherryapp/ds/lines';
import { lotMatchesLine, lotNumber, partNumber, workOrder } from '@cherryapp/ds/validators';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzResultModule } from 'ng-zorro-antd/result';
import { NzSelectModule } from 'ng-zorro-antd/select';

import { DEFECT_CODES } from '../../data/production';

export interface ScrapReport {
  line: string;
  workOrder: string;
  partNumber: string;
  lotNumber: string;
  defectCode: string;
  quantity: number | null;
  comment: string;
}

const EMPTY: ScrapReport = {
  line: '',
  workOrder: '',
  partNumber: '',
  lotNumber: '',
  defectCode: '',
  quantity: null,
  comment: '',
};

@Component({
  selector: 'app-scrap',
  imports: [
    FormField,
    FormRoot,
    DsButton,
    DsFormField,
    DsLotNumberInput,
    DsQuantityInput,
    NzFormModule,
    NzInputModule,
    NzResultModule,
    NzSelectModule,
  ],
  templateUrl: './scrap.html',
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
      column-gap: var(--ds-space-3);
    }
  `,
})
export class Scrap {
  /** A sorok listája a közös service-ből (ugyanaz, mint az Andon táblán). */
  protected readonly lines = inject(LineDirectory).lines;
  protected readonly defectCodes = DEFECT_CODES;

  private readonly model = signal<ScrapReport>({ ...EMPTY });

  protected readonly saved = signal<ScrapReport | null>(null);

  protected readonly report = form(
    this.model,
    (path) => {
      required(path.line);
      required(path.workOrder);
      workOrder(path.workOrder);
      required(path.partNumber);
      partNumber(path.partNumber);
      required(path.lotNumber);
      lotNumber(path.lotNumber);
      // Mezők közötti szabály: a lot sorkódja = a kiválasztott sor
      lotMatchesLine(path.lotNumber, path.line);
      required(path.defectCode);
      required(path.quantity);
      min(path.quantity, 1);
      max(path.quantity, 10000);
      // Feltételes szabály: „Egyéb” hibakódnál kötelező a megjegyzés
      required(path.comment, {
        when: ({ valueOf }) => valueOf(path.defectCode) === 'OTHER',
        message: 'Egyéb hibakódnál írja le a hibát.',
      });
      maxLength(path.comment, 500);
    },
    {
      submission: {
        action: async (field) => {
          // Itt hívnánk a backendet (pl. MES / minőségügyi rendszer); a demóban csak nyugtázzuk.
          this.saved.set(field().value());
          return undefined;
        },
      },
    },
  );

  protected newReport(): void {
    // A sort és a rendelést megtartjuk: egymás után többet is rögzítenek ugyanarról
    const { line, workOrder, partNumber } = this.model();
    this.model.set({ ...EMPTY, line, workOrder, partNumber });
    this.report().reset();
    this.saved.set(null);
  }
}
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

Teljes új tartalom (ezzel felülírható a fájl):

```html
<h1>Selejtrögzítés</h1>

@if (saved(); as data) {
  <nz-result
    nzStatus="success"
    nzTitle="Selejt rögzítve"
    [nzSubTitle]="data.quantity + ' db – ' + data.lotNumber + ' (' + data.line + ')'"
  >
    <div nz-result-extra>
      <ds-button (pressed)="newReport()">Újabb rögzítés</ds-button>
    </div>
  </nz-result>
} @else {
  <form nz-form nzLayout="vertical" [formRoot]="report">
    <div class="grid">
      <ds-form-field label="Gyártósor" for="line" [field]="report.line">
        <nz-select nzId="line" nzPlaceHolder="Válasszon sort" [formField]="report.line">
          @for (line of lines(); track line.code) {
            <nz-option [nzValue]="line.code" [nzLabel]="line.code + ' – ' + line.name" />
          }
        </nz-select>
      </ds-form-field>

      <ds-form-field label="Gyártási rendelés" for="workOrder" [field]="report.workOrder">
        <input nz-input id="workOrder" placeholder="WO-1234567" [formField]="report.workOrder" />
      </ds-form-field>

      <ds-form-field
        label="Cikkszám"
        for="partNumber"
        hint="Minta: VLV-10234-A1"
        [field]="report.partNumber"
      >
        <input nz-input id="partNumber" [formField]="report.partNumber" />
      </ds-form-field>

      <ds-form-field
        label="Lot-szám"
        for="lotNumber"
        hint="Sor – gyártás napja (ÉÉHHNN) – sorszám"
        [field]="report.lotNumber"
      >
        <ds-lot-number-input inputId="lotNumber" [formField]="report.lotNumber" />
      </ds-form-field>

      <ds-form-field label="Hibakód" for="defectCode" [field]="report.defectCode">
        <nz-select nzId="defectCode" nzPlaceHolder="Válasszon" [formField]="report.defectCode">
          @for (defect of defectCodes; track defect.code) {
            <nz-option [nzValue]="defect.code" [nzLabel]="defect.label" />
          }
        </nz-select>
      </ds-form-field>

      <ds-form-field label="Mennyiség" for="quantity" [field]="report.quantity">
        <ds-quantity-input inputId="quantity" [formField]="report.quantity" />
      </ds-form-field>
    </div>

    <ds-form-field label="Megjegyzés" for="comment" [field]="report.comment">
      <textarea nz-input id="comment" rows="3" [formField]="report.comment"></textarea>
    </ds-form-field>

    <ds-button type="submit" icon="check-circle">Rögzítés</ds-button>
  </form>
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

