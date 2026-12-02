# 5. lépés – Közös validátorok: formátum, mezők közötti és feltételes szabály

> **Tag:** `step-05-validators` · **Idő:** 3. sáv (13:00–14:30), kb. 30 perc
> **Változások:** `git diff step-04-form-controls step-05-validators` · [GitHub összevetés](https://github.com/training360-trainings/Angular-architect-library/compare/step-04-form-controls...step-05-validators)

## Cél

`@cherryapp/ds/validators`: tiszta TS ellenőrzők (cikkszám, rendelés, lot-szám), Signal Forms szabályok és Reactive Forms adapterek. A Selejtrögzítés mezők közötti (lot ↔ sor), a Műszakátadás feltételes és `validate()`-es szabályt kap.

## Mit mondj el

- Három réteg: tiszta TS (bárhol futtatható) → Signal Forms szabály → Reactive Forms `ValidatorFn`.
- Üres értéket egyik szabály sem ellenőriz – arra a `required()` való.
- Mezők közötti szabály: `validate(path, ({ value, valueOf }) => …)` – a `valueOf()` másik mezőt olvas.
- Feltételes: `required(path, { when: ({ valueOf }) => … })`.
- Hibaüzenet `kind` szerint a `DS_CONFIG`-ból, `{expected}` behelyettesítéssel.

## Parancsok (a fájlok előtt)

```shell
# a ds-workspace mappában
mkdir projects/ds/src/validators
```

## Fájlok

Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.

### új: `ds-workspace/projects/ds/src/validators/production-validators.ts`

```ts
/*
 * Tiszta TypeScript ellenőrzők – nincs bennük Angular.
 * Ugyanezek a függvények működnek Signal Formsszal, Reactive Formsszal, backend oldalon (Node)
 * és unit tesztben is.
 *
 * A formátumok egy kitalált gyár szabályai (képzési példa).
 */

/** Cikkszám: 3 betű – 5 számjegy – opcionális 2 jegyű revízió. Pl. `VLV-10234-A1`. */
export function isValidPartNumber(value: string): boolean {
  return /^[A-Z]{3}-\d{5}(-[A-Z0-9]{2})?$/.test(value.trim());
}

/** Gyártási rendelés: `WO-` + 7 számjegy. Pl. `WO-1234567`. */
export function isValidWorkOrder(value: string): boolean {
  return /^WO-\d{7}$/.test(value.trim());
}

const LOT_PATTERN = /^L(\d{2})-(\d{2})(\d{2})(\d{2})-(\d{3})$/;

/**
 * Lot-szám: `L<sor>-<ÉÉHHNN>-<sorszám>`, pl. `L03-261127-014`.
 * A sor 01–99, a dátumnak létező napnak kell lennie, a sorszám 001–999.
 */
export function isValidLotNumber(value: string): boolean {
  const match = LOT_PATTERN.exec(value.trim());
  if (!match) {
    return false;
  }
  const [, line, yy, mm, dd, seq] = match.map(Number) as number[];
  const date = new Date(2000 + yy, mm - 1, dd);
  const realDate =
    date.getFullYear() === 2000 + yy && date.getMonth() === mm - 1 && date.getDate() === dd;
  return line > 0 && seq > 0 && realDate;
}

/** A lot-számból a sor kódja (`L03-261127-014` → `L03`), vagy `undefined`. */
export function lotLineCode(value: string): string | undefined {
  return LOT_PATTERN.test(value.trim()) ? value.trim().slice(0, 3) : undefined;
}
```

### új: `ds-workspace/projects/ds/src/validators/signal-forms.ts`

```ts
import {
  PathKind,
  SchemaPath,
  SchemaPathRules,
  ValidationError,
  ValidationErrorOptions,
  validate,
} from '@angular/forms/signals';

import {
  isValidLotNumber,
  isValidPartNumber,
  isValidWorkOrder,
  lotLineCode,
} from './production-validators';

type StringPath<TPathKind extends PathKind> = SchemaPath<
  string,
  SchemaPathRules.Supported,
  TPathKind
>;

/**
 * Közös minta: az üres értéket nem ellenőrizzük (arra a `required()` való),
 * hibánál `kind` alapján a `ds-form-field` keresi meg az üzenetet.
 */
function stringRule<TPathKind extends PathKind>(
  path: StringPath<TPathKind>,
  kind: string,
  isValid: (value: string) => boolean,
  options?: ValidationErrorOptions,
): void {
  validate(path, ({ value }) => {
    const current = value();
    return current && !isValid(current) ? { kind, ...options } : undefined;
  });
}

/** Signal Forms szabály: cikkszám. */
export function partNumber<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  options?: ValidationErrorOptions,
): void {
  stringRule(path, 'partNumber', isValidPartNumber, options);
}

/** Signal Forms szabály: gyártási rendelés száma. */
export function workOrder<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  options?: ValidationErrorOptions,
): void {
  stringRule(path, 'workOrder', isValidWorkOrder, options);
}

/** Signal Forms szabály: lot-szám formátuma. */
export function lotNumber<TPathKind extends PathKind = PathKind.Root>(
  path: StringPath<TPathKind>,
  options?: ValidationErrorOptions,
): void {
  stringRule(path, 'lotNumber', isValidLotNumber, options);
}

/** A `lotLineMismatch` hiba: a várt sor kódja a `{expected}` helyére kerül az üzenetben. */
export interface LotLineMismatchError extends ValidationError {
  readonly kind: 'lotLineMismatch';
  readonly expected: string;
}

/**
 * Mezők közötti szabály: a lot-szám sorkódja egyezzen a kiválasztott sorral.
 * A hiba a lot-szám mezőn jelenik meg; a `valueOf()` egy másik mező értékét olvassa.
 */
export function lotMatchesLine<TPathKind extends PathKind = PathKind.Root>(
  lot: StringPath<TPathKind>,
  line: StringPath<TPathKind>,
): void {
  validate(lot, ({ value, valueOf }) => {
    const expected = valueOf(line);
    const actual = lotLineCode(value());
    if (!expected || !actual || actual === expected) {
      return undefined;
    }
    const error: LotLineMismatchError = { kind: 'lotLineMismatch', expected };
    return error;
  });
}
```

### új: `ds-workspace/projects/ds/src/validators/reactive-forms.ts`

```ts
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

import {
  isValidLotNumber,
  isValidPartNumber,
  isValidWorkOrder,
  lotLineCode,
} from './production-validators';

function stringValidator(kind: string, isValid: (value: string) => boolean): ValidatorFn {
  return (control: AbstractControl<string | null>): ValidationErrors | null => {
    const value = control.value;
    return value && !isValid(value) ? { [kind]: true } : null;
  };
}

/**
 * Reactive Forms adapterek ugyanazokhoz az ellenőrzőkhöz – a még Reactive Formst használó
 * (pl. Angular 19-ről frissített) alkalmazásokhoz.
 *
 * @example
 * new FormControl('', [Validators.required, DsValidators.partNumber()])
 * new FormGroup({ line, lotNumber }, { validators: DsValidators.lotMatchesLine('lotNumber', 'line') })
 */
export const DsValidators = {
  partNumber: (): ValidatorFn => stringValidator('partNumber', isValidPartNumber),
  workOrder: (): ValidatorFn => stringValidator('workOrder', isValidWorkOrder),
  lotNumber: (): ValidatorFn => stringValidator('lotNumber', isValidLotNumber),

  /** FormGroup szintű validátor: a lot-szám sorkódja egyezzen a sorral. */
  lotMatchesLine:
    (lotKey: string, lineKey: string): ValidatorFn =>
    (group: AbstractControl): ValidationErrors | null => {
      const expected = group.get(lineKey)?.value as string | null;
      const actual = lotLineCode((group.get(lotKey)?.value as string | null) ?? '');
      return expected && actual && actual !== expected
        ? { lotLineMismatch: { expected } }
        : null;
    },
};
```

### új: `ds-workspace/projects/ds/src/validators/public-api.ts`

```ts
export * from './production-validators';
export * from './reactive-forms';
export * from './signal-forms';
```

### módosítás: `ds-workspace/projects/ds/package.json`

```diff
@@ -19,4 +19,5 @@
     "./status": "./src/status/public-api.ts",
     "./form-controls": "./src/form-controls/public-api.ts",
+    "./validators": "./src/validators/public-api.ts",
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
    "./styles/tokens.css": "./styles/tokens.css"
  }
}
```

### módosítás: `ds-workspace/projects/ds/src/core/ds-config.ts`

```diff
@@ -29,4 +29,9 @@ export const DEFAULT_ERROR_MESSAGES: DsErrorMessages = {
   max: 'A legnagyobb érték: {max}.',
   pattern: 'Érvénytelen formátum.',
+  // @cherryapp/ds/validators
+  partNumber: 'Érvénytelen cikkszám (minta: VLV-10234-A1).',
+  workOrder: 'Érvénytelen rendelésszám (minta: WO-1234567).',
+  lotNumber: 'Érvénytelen lot-szám (minta: L03-261127-014).',
+  lotLineMismatch: 'A lot-szám nem ehhez a sorhoz tartozik (várt sor: {expected}).',
 };
 
```

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { InjectionToken } from '@angular/core';
import { IconDefinition } from '@ant-design/icons-angular';

/** Validációs hibaüzenetek a hiba `kind` mezője szerint. `{név}` helyére a hiba azonos nevű mezője kerül. */
export type DsErrorMessages = Record<string, string>;

export interface DsConfig {
  /** Márkaszín (NG-Zorro `primaryColor`). */
  primaryColor: string;
  /** A sötét NG-Zorro téma CSS fájljának útvonala (az alkalmazás assetjei között). */
  darkThemeHref: string;
  /** Hibaüzenetek, a beépítettek felülírhatók. */
  errorMessages: DsErrorMessages;
}

/** Az alkalmazás által megadható beállítások: minden mező opcionális. */
export type DsOptions = Partial<Omit<DsConfig, 'errorMessages'>> & {
  errorMessages?: DsErrorMessages;
  /** Az alkalmazás saját ikonjai (a design system ikonjai mellé). */
  icons?: IconDefinition[];
};

export const DEFAULT_ERROR_MESSAGES: DsErrorMessages = {
  required: 'Kötelező mező.',
  email: 'Érvénytelen e-mail-cím.',
  minLength: 'Legalább {minLength} karakter kell.',
  maxLength: 'Legfeljebb {maxLength} karakter lehet.',
  min: 'A legkisebb érték: {min}.',
  max: 'A legnagyobb érték: {max}.',
  pattern: 'Érvénytelen formátum.',
  // @cherryapp/ds/validators
  partNumber: 'Érvénytelen cikkszám (minta: VLV-10234-A1).',
  workOrder: 'Érvénytelen rendelésszám (minta: WO-1234567).',
  lotNumber: 'Érvénytelen lot-szám (minta: L03-261127-014).',
  lotLineMismatch: 'A lot-szám nem ehhez a sorhoz tartozik (várt sor: {expected}).',
};

export const DEFAULT_DS_CONFIG: DsConfig = {
  primaryColor: '#0b5cad',
  darkThemeHref: 'themes/ng-zorro-antd.dark.min.css',
  errorMessages: DEFAULT_ERROR_MESSAGES,
};

/**
 * A design system beállításai. `provideDs()` adja meg; ha hiányzik, az alapértékek érvényesek,
 * így a komponensek önállóan (pl. tesztben) is működnek.
 */
export const DS_CONFIG = new InjectionToken<DsConfig>('DS_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_DS_CONFIG,
});
```

### módosítás: `ds-workspace/projects/portal/src/app/pages/scrap/scrap.ts`

```diff
@@ -4,4 +4,5 @@ import { DsButton } from '@cherryapp/ds/button';
 import { DsLotNumberInput, DsQuantityInput } from '@cherryapp/ds/form-controls';
 import { DsFormField } from '@cherryapp/ds/form-field';
+import { lotMatchesLine, lotNumber, partNumber, workOrder } from '@cherryapp/ds/validators';
 import { NzFormModule } from 'ng-zorro-antd/form';
 import { NzInputModule } from 'ng-zorro-antd/input';
@@ -67,10 +68,20 @@ export class Scrap {
       required(path.line);
       required(path.workOrder);
+      workOrder(path.workOrder);
       required(path.partNumber);
+      partNumber(path.partNumber);
       required(path.lotNumber);
+      lotNumber(path.lotNumber);
+      // Mezők közötti szabály: a lot sorkódja = a kiválasztott sor
+      lotMatchesLine(path.lotNumber, path.line);
       required(path.defectCode);
       required(path.quantity);
       min(path.quantity, 1);
       max(path.quantity, 10000);
+      // Feltételes szabály: „Egyéb” hibakódnál kötelező a megjegyzés
+      required(path.comment, {
+        when: ({ valueOf }) => valueOf(path.defectCode) === 'OTHER',
+        message: 'Egyéb hibakódnál írja le a hibát.',
+      });
       maxLength(path.comment, 500);
     },
```

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { Component, signal } from '@angular/core';
import { FormField, FormRoot, form, max, maxLength, min, required } from '@angular/forms/signals';
import { DsButton } from '@cherryapp/ds/button';
import { DsLotNumberInput, DsQuantityInput } from '@cherryapp/ds/form-controls';
import { DsFormField } from '@cherryapp/ds/form-field';
import { lotMatchesLine, lotNumber, partNumber, workOrder } from '@cherryapp/ds/validators';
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

### módosítás: `ds-workspace/projects/portal/src/app/pages/handover/handover.ts`

```diff
@@ -1,5 +1,13 @@
 import { JsonPipe } from '@angular/common';
 import { Component, signal } from '@angular/core';
-import { FormField, FormRoot, form, maxLength, min, required } from '@angular/forms/signals';
+import {
+  FormField,
+  FormRoot,
+  form,
+  maxLength,
+  min,
+  required,
+  validate,
+} from '@angular/forms/signals';
 import { DsButton } from '@cherryapp/ds/button';
 import { DsQuantityInput, DsShift, DsShiftPicker, currentShift } from '@cherryapp/ds/form-controls';
@@ -53,4 +61,17 @@ export class HandoverPage {
       min(path.produced, 0);
       min(path.scrap, 0);
+      // Mezők közötti szabály, közvetlenül validate()-tel
+      validate(path.scrap, ({ value, valueOf }) => {
+        const produced = valueOf(path.produced);
+        const scrap = value();
+        return scrap !== null && produced !== null && scrap > produced
+          ? { kind: 'scrapTooHigh', message: 'A selejt nem lehet több a legyártott mennyiségnél.' }
+          : undefined;
+      });
+      // Feltételes szabály: nyitott hibánál kötelező leírni
+      required(path.notes, {
+        when: ({ valueOf }) => valueOf(path.openIssue),
+        message: 'Nyitott hibánál írja le, mi a teendő.',
+      });
       maxLength(path.notes, 1000);
     },
```

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import {
  FormField,
  FormRoot,
  form,
  maxLength,
  min,
  required,
  validate,
} from '@angular/forms/signals';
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
      // Mezők közötti szabály, közvetlenül validate()-tel
      validate(path.scrap, ({ value, valueOf }) => {
        const produced = valueOf(path.produced);
        const scrap = value();
        return scrap !== null && produced !== null && scrap > produced
          ? { kind: 'scrapTooHigh', message: 'A selejt nem lehet több a legyártott mennyiségnél.' }
          : undefined;
      });
      // Feltételes szabály: nyitott hibánál kötelező leírni
      required(path.notes, {
        when: ({ valueOf }) => valueOf(path.openIssue),
        message: 'Nyitott hibánál írja le, mi a teendő.',
      });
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

## Ellenőrzés

```shell
npm start
# Selejtrögzítés: sor = L02, lot = 03261127014 → „A lot-szám nem ehhez a sorhoz tartozik (várt sor: L02).”
#   lot = 02261332014 → „Érvénytelen lot-szám” (nincs 32-e); hibakód „Egyéb” → a megjegyzés kötelező
# Műszakátadás: legyártott 10, selejt 12 → „A selejt nem lehet több…”; „Nyitott hiba” bepipálva → megjegyzés kötelező
```

## Ha elakad

- Saját hiba többletmezővel (`expected`) → előbb típusos változóba (`const error: LotLineMismatchError = …`), különben a TS objektumliterál-ellenőrzése jelez.

## Lemaradás esetén

```shell
git stash
git checkout step-05-validators
cd ds-workspace
npm install
```

