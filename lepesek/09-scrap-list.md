# 9. lépés (opcionális) – Mai rögzítések listája

> **Tag:** `step-09-scrap-list` · **Idő:** opcionális, kb. 15 perc – a 6. lépés után bármikor (a selejt oldal a 6–8. lépésben nem változik)
> **Változások:** `git diff step-08-publish step-09-scrap-list` · [GitHub összevetés](https://github.com/training360-trainings/Angular-architect-library/compare/step-08-publish...step-09-scrap-list)

## Cél

A Selejtrögzítés alatt táblázat a mai rögzítésekről és összesítés hibakódonként. Egy csak megjelenítő komponens (`ScrapList`), amely inputként kapja az adatot, az összesítéseket `computed` signalok adják.

## Mit mondj el

- Megjelenítő komponens: `input.required()` az adat, nincs benne logika a mentésről – a szülő (`Scrap`) tartja a listát egy `signal`-ban.
- `computed`: az összesen és a hibakódonkénti bontás magától frissül minden új rögzítésnél, nincs kézi újraszámolás.
- `signal.update()` immutábilisan: új tömb, a legújabb elöl – így a változásérzékelés biztosan észreveszi.
- Magyar számformátum (1 524) a 6. lépésben beállított `LOCALE_ID` miatt.
- Élesben a lista a backendről jönne (`httpResource`), a rögzítés után `reload()`.

## Parancsok (a fájlok előtt)

```shell
# a ds-workspace mappában
npx ng g c pages/scrap/scrap-list --project portal --flat --inline-template --inline-style --skip-tests
```

## Fájlok

Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/pages/scrap/scrap-list.ts`

```ts
import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { NzTableModule } from 'ng-zorro-antd/table';

import { DEFECT_CODES } from '../../data/production';
import type { ScrapReport } from './scrap';

/** Egy rögzített selejt, a rögzítés idejével. */
export interface ScrapEntry extends ScrapReport {
  recordedAt: Date;
}

const LABELS = new Map(DEFECT_CODES.map((d) => [d.code, d.label]));

/**
 * A mai rögzítések listája és összesítése.
 *
 * Csak megjelenít: az adatot inputként kapja, az összesítések `computed` signalok,
 * így minden új rögzítésnél maguktól frissülnek.
 */
@Component({
  selector: 'app-scrap-list',
  imports: [DatePipe, DecimalPipe, NzTableModule],
  template: `
    <h2>Mai rögzítések</h2>
    <nz-table
      #table
      nzSize="small"
      [nzData]="entries()"
      [nzShowPagination]="false"
      nzNoResult="Még nincs rögzítés."
    >
      <thead>
        <tr>
          <th>Idő</th>
          <th>Sor</th>
          <th>Lot-szám</th>
          <th>Hibakód</th>
          <th nzAlign="right">Darab</th>
        </tr>
      </thead>
      <tbody>
        @for (entry of table.data; track $index) {
          <tr>
            <td>{{ entry.recordedAt | date: 'HH:mm' }}</td>
            <td>{{ entry.line }}</td>
            <td>{{ entry.lotNumber }}</td>
            <td>{{ label(entry.defectCode) }}</td>
            <td nzAlign="right">{{ entry.quantity | number }}</td>
          </tr>
        }
      </tbody>
    </nz-table>

    @if (entries().length) {
      <p class="summary">
        Összesen: <strong>{{ total() | number }} db</strong>
        @for (row of byDefect(); track row.code) {
          · {{ label(row.code) }}: {{ row.quantity | number }} db
        }
      </p>
    }
  `,
  styles: `
    .summary {
      margin-top: var(--ds-space-2);
      color: var(--ds-color-text-muted);
    }
  `,
})
export class ScrapList {
  readonly entries = input.required<readonly ScrapEntry[]>();

  /** Összes selejt darabszám. */
  protected readonly total = computed(() =>
    this.entries().reduce((sum, entry) => sum + (entry.quantity ?? 0), 0),
  );

  /** Darabszám hibakódonként, a leggyakoribb elöl. */
  protected readonly byDefect = computed(() => {
    const sums = new Map<string, number>();
    for (const entry of this.entries()) {
      sums.set(entry.defectCode, (sums.get(entry.defectCode) ?? 0) + (entry.quantity ?? 0));
    }
    return [...sums.entries()]
      .map(([code, quantity]) => ({ code, quantity }))
      .sort((a, b) => b.quantity - a.quantity);
  });

  protected label(code: string): string {
    return LABELS.get(code) ?? code;
  }
}
```

### módosítás: `ds-workspace/projects/portal/src/app/pages/scrap/scrap.ts`

```diff
@@ -12,4 +12,5 @@ import { NzSelectModule } from 'ng-zorro-antd/select';
 
 import { DEFECT_CODES } from '../../data/production';
+import { type ScrapEntry, ScrapList } from './scrap-list';
 
 export interface ScrapReport {
@@ -46,4 +47,5 @@ const EMPTY: ScrapReport = {
     NzResultModule,
     NzSelectModule,
+    ScrapList,
   ],
   templateUrl: './scrap.html',
@@ -65,4 +67,7 @@ export class Scrap {
   protected readonly saved = signal<ScrapReport | null>(null);
 
+  /** A mai rögzítések (a legújabb elöl). A demóban csak memóriában vannak. */
+  protected readonly entries = signal<ScrapEntry[]>([]);
+
   protected readonly report = form(
     this.model,
@@ -92,5 +97,7 @@ export class Scrap {
         action: async (field) => {
           // Itt hívnánk a backendet (pl. MES / minőségügyi rendszer); a demóban csak nyugtázzuk.
-          this.saved.set(field().value());
+          const value = field().value();
+          this.saved.set(value);
+          this.entries.update((list) => [{ ...value, recordedAt: new Date() }, ...list]);
           return undefined;
         },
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
import { type ScrapEntry, ScrapList } from './scrap-list';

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
    ScrapList,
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

  /** A mai rögzítések (a legújabb elöl). A demóban csak memóriában vannak. */
  protected readonly entries = signal<ScrapEntry[]>([]);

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
          const value = field().value();
          this.saved.set(value);
          this.entries.update((list) => [{ ...value, recordedAt: new Date() }, ...list]);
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
@@ -64,2 +64,4 @@
   </form>
 }
+
+<app-scrap-list [entries]="entries()" />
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

<app-scrap-list [entries]="entries()" />
```

Teszt (ha a 7. lépés már megvolt): egy új eset a selejt oldal tesztjében.

### módosítás: `ds-workspace/projects/portal/src/app/pages/scrap/scrap.spec.ts`

```diff
@@ -61,3 +61,19 @@ describe('Selejtrögzítés', () => {
     expect(errors()).toContain('A lot-szám nem ehhez a sorhoz tartozik (várt sor: L02).');
   });
+
+  it('sikeres rögzítés után a lista és az összesítés frissül', async () => {
+    const { fixture, element, submit } = await setup();
+    const report = fixture.componentInstance['report'];
+    report.line().value.set('L02');
+    report.workOrder().value.set('WO-1234567');
+    report.partNumber().value.set('VLV-10234-A1');
+    report.lotNumber().value.set('L02-261127-014');
+    report.defectCode().value.set('SCRATCH');
+    report.quantity().value.set(24);
+
+    await submit();
+
+    expect(element.querySelectorAll('app-scrap-list tbody tr')).toHaveLength(1);
+    expect(element.querySelector('app-scrap-list .summary')?.textContent).toContain('Összesen: 24 db');
+  });
 });
```

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideDs } from '@cherryapp/ds/core';
import { provideNzIconsTesting } from 'ng-zorro-antd/icon/testing';

import { Scrap } from './scrap';

describe('Selejtrögzítés', () => {
  async function setup() {
    TestBed.configureTestingModule({
      providers: [
        provideDs(),
        provideNzIconsTesting(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    const fixture = TestBed.createComponent(Scrap);
    // A sorok listáját (httpResource) a teszt szolgálja ki, még a whenStable() előtt
    TestBed.tick();
    TestBed.inject(HttpTestingController)
      .expectOne('data/lines.json')
      .flush([
        { code: 'L02', name: 'Megmunkálás', status: 'running', target: 1, produced: 0, scrap: 0 },
      ]);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const submit = async () => {
      element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    };
    const errors = () =>
      Array.from(element.querySelectorAll('.ant-form-item-explain-error')).map((e) =>
        e.textContent?.trim(),
      );
    return { fixture, element, submit, errors };
  }

  it('üres beküldéskor a kötelező mezőknél magyar hibaüzenet jelenik meg', async () => {
    const { element, submit, errors } = await setup();

    await submit();

    expect(errors()).toHaveLength(6);
    expect(errors()[0]).toBe('Kötelező mező.');
    expect(element.querySelector('nz-result')).toBeNull();
  });

  it('jelzi, ha a lot-szám más sorhoz tartozik, mint a kiválasztott', async () => {
    const { fixture, element, submit, errors } = await setup();

    // Az nz-select helyett közvetlenül a mezőt állítjuk (a Signal Forms modell írható)
    fixture.componentInstance['report'].line().value.set('L02');
    const lot = element.querySelector<HTMLInputElement>('#lotNumber')!;
    lot.value = '03261127014';
    lot.dispatchEvent(new Event('input'));
    await submit();

    expect(errors()).toContain('A lot-szám nem ehhez a sorhoz tartozik (várt sor: L02).');
  });

  it('sikeres rögzítés után a lista és az összesítés frissül', async () => {
    const { fixture, element, submit } = await setup();
    const report = fixture.componentInstance['report'];
    report.line().value.set('L02');
    report.workOrder().value.set('WO-1234567');
    report.partNumber().value.set('VLV-10234-A1');
    report.lotNumber().value.set('L02-261127-014');
    report.defectCode().value.set('SCRATCH');
    report.quantity().value.set(24);

    await submit();

    expect(element.querySelectorAll('app-scrap-list tbody tr')).toHaveLength(1);
    expect(element.querySelector('app-scrap-list .summary')?.textContent).toContain('Összesen: 24 db');
  });
});
```

## Ellenőrzés

```shell
npm start
# Selejtrögzítés: két rögzítés után a táblázatban 2 sor, a legújabb felül;
# alatta „Összesen: … db · <hibakód>: … db”, a leggyakoribb hibakód elöl
npm test   # portal: 4 teszt zöld
```

## Ha elakad

- A lista nem frissül → a `push()` helyett `update((list) => [új, ...list])` kell (új tömb).
- `Circular dependency` figyelmeztetés → a `scrap-list.ts` a `ScrapReport`-ot `import type`-pal hozza be.
- Pont helyett vessző / angol számformátum → hiányzik a 6. lépés `LOCALE_ID` beállítása.

## Lemaradás esetén

```shell
git stash
git checkout step-09-scrap-list
cd ds-workspace
npm install
```

