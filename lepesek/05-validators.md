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

## Parancsok

```shell
# a ds-workspace mappában
mkdir projects/ds/src/validators
```

## Fájlok

Sorrendben; `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő).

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

