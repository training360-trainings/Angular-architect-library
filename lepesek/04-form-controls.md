# 4. lépés – Saját űrlapelemek Signal Formsszal (`FormValueControl`)

> **Tag:** `step-04-form-controls` · **Idő:** 3. sáv (13:00–14:30), kb. 60 perc
> **Változások:** `git diff step-03-design-system step-04-form-controls` · [GitHub összevetés](https://github.com/training360-trainings/Angular-architect-library/compare/step-03-design-system...step-04-form-controls)

## Cél

Három saját űrlapelem: lot-szám (gépelés közben tagol), darabszám (ezres tagolás + „db”), műszakválasztó (egy CVA-s NG-Zorro elem becsomagolva). Két új oldal: Selejtrögzítés és Műszakátadás, egyelőre csak beépített validátorokkal.

## Mit mondj el

- `FormValueControl`: elég egy `value = model()`; a `disabled`, `invalid`, `touched` inputot és a `touch` outputot a `[formField]` köti be. Nincs `NG_VALUE_ACCESSOR`, `forwardRef`, `writeValue`.
- Ugyanez a vezérlő **Reactive Formsban is működik** (`[formControl]`) – a 7. lépés tesztje mutatja.
- `DsShiftPicker`: belül `ngModel` (CVA-s `nz-segmented`), kívül `FormValueControl` – minta bármelyik NG-Zorro elem becsomagolására.
- `form(model, schema, { submission })` + `<form [formRoot]>`: a beküldés csak érvényes űrlapnál fut.
- ⚠ `[formField]` mellett nem lehet `maxlength`/`required` attribútum (NG8022) → a sémába (`maxLength(...)`).

## Parancsok (a fájlok előtt)

```shell
# a ds-workspace mappában
mkdir projects/portal/src/app/data
# űrlapelemek (a form-controls belépési pont mappáját is létrehozza)
npx ng g c lot-number-input --project ds --path projects/ds/src/form-controls --flat --inline-template --inline-style --skip-tests
npx ng g c quantity-input --project ds --path projects/ds/src/form-controls --flat --inline-template --inline-style --skip-tests
npx ng g c shift-picker --project ds --path projects/ds/src/form-controls --flat --inline-template --inline-style --skip-tests
# oldalak – ezeknek külön .html sablonjuk van
npx ng g c pages/scrap --project portal --inline-style --skip-tests
npx ng g c pages/handover --project portal --inline-style --skip-tests
```

## Fájlok

Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/ds/src/form-controls/lot-number-input.ts`

```ts
import { Component, input, model, output } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { NzInputModule } from 'ng-zorro-antd/input';

/**
 * Lot-szám formázása gépelés közben: `L03-261127-014`
 * (sor kódja – gyártás napja ÉÉHHNN – sorszám). Csak a számjegyeket tartja meg, legfeljebb 11-et.
 */
export function formatLotNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (!digits) {
    return '';
  }
  return [`L${digits.slice(0, 2)}`, digits.slice(2, 8), digits.slice(8, 11)]
    .filter((part) => part && part !== 'L')
    .join('-');
}

/**
 * Lot-szám mező.
 *
 * Signal Forms egyéni vezérlő: elég a `FormValueControl` szerződést teljesíteni
 * (`value` model), nincs szükség `ControlValueAccessor`-ra és providerre.
 * A `disabled`, `invalid`, `touched` inputokat és a `touch` outputot a `[formField]` köti be.
 *
 * @example
 * <ds-lot-number-input inputId="lot" [formField]="form.lotNumber" />
 */
@Component({
  selector: 'ds-lot-number-input',
  imports: [NzInputModule],
  template: `
    <input
      nz-input
      [id]="inputId()"
      [value]="value()"
      [disabled]="disabled()"
      [nzStatus]="invalid() && touched() ? 'error' : ''"
      placeholder="L03-261127-014"
      inputmode="numeric"
      autocomplete="off"
      spellcheck="false"
      (input)="onInput($event)"
      (blur)="touch.emit()"
    />
  `,
})
export class DsLotNumberInput implements FormValueControl<string> {
  readonly value = model('');
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();

  /** A belső `<input>` id-ja (a `ds-form-field` címkéje erre mutat). */
  readonly inputId = input<string>();

  protected onInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    const formatted = formatLotNumber(element.value);
    // A formázott értéket visszaírjuk, hogy a tagolás azonnal megjelenjen
    element.value = formatted;
    this.value.set(formatted);
  }
}
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/ds/src/form-controls/quantity-input.ts`

```ts
import { Component, computed, input, model, output, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { NzInputModule } from 'ng-zorro-antd/input';

const formatter = new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 0 });

/** Egész mennyiség kiolvasása a beírt szövegből (`1 250` → `1250`). Üres szöveg → `null`. */
export function parseQuantity(text: string): number | null {
  const digits = text.replace(/\D/g, '');
  return digits ? Number(digits) : null;
}

/** Mennyiség megjelenítése ezres tagolással (`1250` → `1 250`). */
export function formatQuantity(value: number | null): string {
  return value === null ? '' : formatter.format(value);
}

/**
 * Darabszám mező: a modellben szám (vagy `null`), a mezőben tagolt szöveg + mértékegység.
 *
 * Gépelés közben a beírt szöveget hagyjuk békén (különben ugrálna a kurzor),
 * kilépéskor formázzuk.
 */
@Component({
  selector: 'ds-quantity-input',
  imports: [NzInputModule],
  template: `
    <nz-input-wrapper>
      <input
        nz-input
        [id]="inputId()"
        [value]="text()"
        [disabled]="disabled()"
        [nzStatus]="invalid() && touched() ? 'error' : ''"
        inputmode="numeric"
        autocomplete="off"
        (input)="onInput($event)"
        (blur)="onBlur()"
      />
      <span nzInputAddonAfter>{{ unit() }}</span>
    </nz-input-wrapper>
  `,
})
export class DsQuantityInput implements FormValueControl<number | null> {
  readonly value = model<number | null>(null);
  readonly disabled = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();
  readonly inputId = input<string>();
  /** Mértékegység (utótag). */
  readonly unit = input('db');

  /** Szerkesztés közben a nyers szöveg, egyébként `null`. */
  private readonly editing = signal<string | null>(null);

  protected readonly text = computed(() => this.editing() ?? formatQuantity(this.value()));

  protected onInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    this.editing.set(raw);
    this.value.set(parseQuantity(raw));
  }

  protected onBlur(): void {
    this.editing.set(null);
    this.touch.emit();
  }
}
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/ds/src/form-controls/shift-picker.ts`

```ts
import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { NzSegmentedModule, NzSegmentedOption } from 'ng-zorro-antd/segmented';

/** Háromműszakos rend. */
export type DsShift = 'morning' | 'afternoon' | 'night';

export const DS_SHIFTS: readonly NzSegmentedOption[] = [
  { value: 'morning', label: 'Délelőtt (6–14)' },
  { value: 'afternoon', label: 'Délután (14–22)' },
  { value: 'night', label: 'Éjszaka (22–6)' },
];

/** Melyik műszak tart az adott időpontban. */
export function currentShift(date: Date = new Date()): DsShift {
  const hour = date.getHours();
  if (hour >= 6 && hour < 14) {
    return 'morning';
  }
  return hour >= 14 && hour < 22 ? 'afternoon' : 'night';
}

/**
 * Műszakválasztó az NG-Zorro `nz-segmented` köré.
 *
 * Az `nz-segmented` régi típusú (ControlValueAccessor) komponens, ezért belül `ngModel`-lel kötjük,
 * kifelé viszont Signal Forms vezérlőként (`FormValueControl`) viselkedik. Ez a minta
 * bármelyik NG-Zorro űrlapelem becsomagolására használható.
 */
@Component({
  selector: 'ds-shift-picker',
  imports: [FormsModule, NzSegmentedModule],
  template: `
    <nz-segmented
      [nzOptions]="options"
      [ngModel]="value()"
      (ngModelChange)="onChange($event)"
      [nzDisabled]="disabled()"
    />
  `,
})
export class DsShiftPicker implements FormValueControl<DsShift> {
  readonly value = model<DsShift>(currentShift());
  readonly disabled = input(false);
  readonly touch = output<void>();

  protected readonly options = [...DS_SHIFTS];

  protected onChange(value: DsShift): void {
    this.value.set(value);
    this.touch.emit();
  }
}
```

### új: `ds-workspace/projects/ds/src/form-controls/public-api.ts`

```ts
export * from './lot-number-input';
export * from './quantity-input';
export * from './shift-picker';
```

### módosítás: `ds-workspace/projects/ds/package.json`

```diff
@@ -18,4 +18,5 @@
     "./form-field": "./src/form-field/public-api.ts",
     "./status": "./src/status/public-api.ts",
+    "./form-controls": "./src/form-controls/public-api.ts",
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
    "./styles/tokens.css": "./styles/tokens.css"
  }
}
```

### új: `ds-workspace/projects/portal/src/app/data/production.ts`

```ts
/** Kitalált gyár törzsadatai a demóhoz. */

export interface ProductionLine {
  code: string;
  name: string;
}

export const LINES: readonly ProductionLine[] = [
  { code: 'L01', name: 'Előszerelés' },
  { code: 'L02', name: 'Megmunkálás' },
  { code: 'L03', name: 'Végszerelés' },
  { code: 'L04', name: 'Tesztállomás' },
  { code: 'L05', name: 'Csomagolás' },
];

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

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/pages/scrap/scrap.ts`

```ts
import { Component, signal } from '@angular/core';
import { FormField, FormRoot, form, max, maxLength, min, required } from '@angular/forms/signals';
import { DsButton } from '@cherryapp/ds/button';
import { DsLotNumberInput, DsQuantityInput } from '@cherryapp/ds/form-controls';
import { DsFormField } from '@cherryapp/ds/form-field';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzResultModule } from 'ng-zorro-antd/result';
import { NzSelectModule } from 'ng-zorro-antd/select';

import { DEFECT_CODES, LINES } from '../../data/production';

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
  protected readonly lines = LINES;
  protected readonly defectCodes = DEFECT_CODES;

  private readonly model = signal<ScrapReport>({ ...EMPTY });

  protected readonly saved = signal<ScrapReport | null>(null);

  protected readonly report = form(
    this.model,
    (path) => {
      required(path.line);
      required(path.workOrder);
      required(path.partNumber);
      required(path.lotNumber);
      required(path.defectCode);
      required(path.quantity);
      min(path.quantity, 1);
      max(path.quantity, 10000);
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

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/pages/scrap/scrap.html`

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
          @for (line of lines; track line.code) {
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

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/pages/handover/handover.ts`

```ts
import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormField, FormRoot, form, maxLength, min, required } from '@angular/forms/signals';
import { DsButton } from '@cherryapp/ds/button';
import { DsQuantityInput, DsShift, DsShiftPicker, currentShift } from '@cherryapp/ds/form-controls';
import { DsFormField } from '@cherryapp/ds/form-field';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';

export interface Handover {
  shift: DsShift;
  operator: string;
  produced: number | null;
  scrap: number | null;
  openIssue: boolean;
  notes: string;
}

@Component({
  selector: 'app-handover',
  imports: [
    JsonPipe,
    FormField,
    FormRoot,
    DsButton,
    DsFormField,
    DsQuantityInput,
    DsShiftPicker,
    NzCheckboxModule,
    NzFormModule,
    NzInputModule,
  ],
  templateUrl: './handover.html',
})
export class HandoverPage {
  private readonly model = signal<Handover>({
    shift: currentShift(),
    operator: '',
    produced: null,
    scrap: null,
    openIssue: false,
    notes: '',
  });

  protected readonly saved = signal<Handover | null>(null);

  protected readonly handover = form(
    this.model,
    (path) => {
      required(path.operator);
      required(path.produced);
      min(path.produced, 0);
      min(path.scrap, 0);
      maxLength(path.notes, 1000);
    },
    {
      submission: {
        action: async (field) => {
          this.saved.set(field().value());
          return undefined;
        },
      },
    },
  );
}
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/pages/handover/handover.html`

```html
<h1>Műszakátadás</h1>

<form nz-form nzLayout="vertical" [formRoot]="handover">
  <ds-form-field label="Műszak" [field]="handover.shift">
    <ds-shift-picker [formField]="handover.shift" />
  </ds-form-field>

  <ds-form-field label="Átadó neve" for="operator" [field]="handover.operator">
    <input nz-input id="operator" autocomplete="name" [formField]="handover.operator" />
  </ds-form-field>

  <ds-form-field label="Legyártott mennyiség" for="produced" [field]="handover.produced">
    <ds-quantity-input inputId="produced" [formField]="handover.produced" />
  </ds-form-field>

  <ds-form-field label="Ebből selejt" for="scrap" hint="Nem kötelező." [field]="handover.scrap">
    <ds-quantity-input inputId="scrap" [formField]="handover.scrap" />
  </ds-form-field>

  <ds-form-field label="Nyitott hiba" [field]="handover.openIssue">
    <!-- Az nz-checkbox ControlValueAccessor: a [formField] ezzel is működik -->
    <label nz-checkbox [formField]="handover.openIssue">Maradt megoldatlan hiba a sorban</label>
  </ds-form-field>

  <ds-form-field label="Megjegyzés a következő műszaknak" for="notes" [field]="handover.notes">
    <textarea nz-input id="notes" rows="4" [formField]="handover.notes"></textarea>
  </ds-form-field>

  <ds-button type="submit" icon="check-circle">Átadás</ds-button>
</form>

@if (saved(); as data) {
  <h2>Átadott adatok</h2>
  <pre>{{ data | json }}</pre>
}
```

### módosítás: `ds-workspace/projects/portal/src/app/app.routes.ts`

```diff
@@ -7,4 +7,14 @@ export const routes: Routes = [
     loadComponent: () => import('./pages/home/home').then((m) => m.Home),
   },
+  {
+    path: 'selejt',
+    title: 'Selejtrögzítés – Gyártósor portál',
+    loadComponent: () => import('./pages/scrap/scrap').then((m) => m.Scrap),
+  },
+  {
+    path: 'muszakatadas',
+    title: 'Műszakátadás – Gyártósor portál',
+    loadComponent: () => import('./pages/handover/handover').then((m) => m.HandoverPage),
+  },
   {
     path: 'beallitasok',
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
@@ -20,4 +20,6 @@ export class App {
   protected readonly menu: MenuItem[] = [
     { path: '/', label: 'Kezdőlap', icon: 'home' },
+    { path: '/selejt', label: 'Selejtrögzítés', icon: 'warning' },
+    { path: '/muszakatadas', label: 'Műszakátadás', icon: 'swap' },
     { path: '/beallitasok', label: 'Beállítások', icon: 'setting' },
   ];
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
    { path: '/selejt', label: 'Selejtrögzítés', icon: 'warning' },
    { path: '/muszakatadas', label: 'Műszakátadás', icon: 'swap' },
    { path: '/beallitasok', label: 'Beállítások', icon: 'setting' },
  ];
}
```

### módosítás: `ds-workspace/projects/portal/src/app/app.config.ts`

```diff
@@ -2,5 +2,11 @@ import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/
 import { provideHttpClient } from '@angular/common/http';
 import { provideRouter, withComponentInputBinding } from '@angular/router';
-import { HomeOutline, PlayCircleOutline, SettingOutline } from '@ant-design/icons-angular/icons';
+import {
+  HomeOutline,
+  PlayCircleOutline,
+  SettingOutline,
+  SwapOutline,
+  WarningOutline,
+} from '@ant-design/icons-angular/icons';
 import { provideDs } from '@cherryapp/ds/core';
 
@@ -15,5 +21,5 @@ export const appConfig: ApplicationConfig = {
     provideDs({
       primaryColor: '#0b5cad',
-      icons: [HomeOutline, SettingOutline, PlayCircleOutline],
+      icons: [HomeOutline, WarningOutline, SwapOutline, SettingOutline, PlayCircleOutline],
     }),
   ],
```

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import {
  HomeOutline,
  PlayCircleOutline,
  SettingOutline,
  SwapOutline,
  WarningOutline,
} from '@ant-design/icons-angular/icons';
import { provideDs } from '@cherryapp/ds/core';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    // Design system: NG-Zorro téma, magyar nyelv, ikonok, hibaüzenetek – egy helyen
    provideDs({
      primaryColor: '#0b5cad',
      icons: [HomeOutline, WarningOutline, SwapOutline, SettingOutline, PlayCircleOutline],
    }),
  ],
};
```

## Ellenőrzés

```shell
npm start
# Selejtrögzítés: üres beküldés → 6× „Kötelező mező.”; lot-szám: 03261127014 → L03-261127-014
# Műszakátadás: a műszakválasztó az aktuális műszakon áll; beküldés után JSON az oldal alján
```

## Ha elakad

- NG8022 → `maxlength` a template-ben; helyette `maxLength(path.x, n)` a sémában.
- A `ds-form-field` címkéje nem fókuszál → a belső inputnak `inputId`, a keretnek `for` kell, ugyanazzal az értékkel.

## Lemaradás esetén

```shell
git stash
git checkout step-04-form-controls
cd ds-workspace
npm install
```

