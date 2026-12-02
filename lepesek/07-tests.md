# 7. lépés – Unit tesztek Vitesttel

> **Tag:** `step-07-tests` · **Idő:** 4. sáv (14:40–16:10), kb. 35 perc
> **Változások:** `git diff step-06-service step-07-tests` · [GitHub összevetés](https://github.com/training360-trainings/Angular-architect-library/compare/step-06-service...step-07-tests)

## Cél

Kevés, de mintaértékű teszt: tiszta függvény (TestBed nélkül), saját vezérlő host komponenssel (Signal Forms és Reactive Forms), komponens inputokkal/outputtal, és egy oldal, amely `httpResource`-t használ.

## Mit mondj el

- Tiszta függvényt TestBed nélkül, `it.each`-csel – a legolcsóbb, legtöbbet érő teszt.
- Egyéni vezérlőt host komponensben tesztelünk: így a `[formField]` / `[formControl]` kötés is fut.
- `httpResource` tesztben: a kérést a `whenStable()` **előtt** kell kiszolgálni (`TestBed.tick()` → `expectOne().flush()`).
- NG-Zorro ikonok tesztben: `provideNzIconsTesting()`.

## Fájlok

Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.

### módosítás: `ds-workspace/package.json`

```diff
@@ -8,5 +8,6 @@
     "build:ds": "ng build ds",
     "watch:ds": "ng build ds --watch --configuration development",
-    "test": "ng test portal --watch=false"
+    "test": "ng test ds --watch=false && ng test portal --watch=false",
+    "test:watch": "ng test ds"
   },
   "private": true,
```

Teljes új tartalom (ezzel felülírható a fájl):

```json
{
  "name": "ds-workspace",
  "version": "0.0.0",
  "scripts": {
    "ng": "ng",
    "start": "ng serve portal",
    "build": "ng build ds && ng build portal",
    "build:ds": "ng build ds",
    "watch:ds": "ng build ds --watch --configuration development",
    "test": "ng test ds --watch=false && ng test portal --watch=false",
    "test:watch": "ng test ds"
  },
  "private": true,
  "dependencies": {
    "@angular/common": "^22.3.0",
    "@angular/compiler": "^22.3.0",
    "@angular/core": "^22.3.0",
    "@angular/forms": "^22.3.0",
    "@angular/platform-browser": "^22.3.0",
    "@angular/router": "^22.3.0",
    "ng-zorro-antd": "^22.2.1",
    "rxjs": "~7.8.0",
    "tslib": "^2.3.0"
  },
  "devDependencies": {
    "@angular/build": "^22.3.0",
    "@angular/cli": "^22.3.0",
    "@angular/compiler-cli": "^22.3.0",
    "jsdom": "^31.0.0",
    "prettier": "^3.8.1",
    "typescript": "~6.0.2",
    "vitest": "^5.0.0"
  }
}
```

### új: `ds-workspace/projects/ds/src/validators/production-validators.spec.ts`

```ts
import {
  isValidLotNumber,
  isValidPartNumber,
  isValidWorkOrder,
  lotLineCode,
} from './production-validators';

// Tiszta függvények: TestBed sem kell, a leggyorsabb és legolcsóbb tesztek.
describe('gyártási ellenőrzők', () => {
  it('cikkszám: revízióval és anélkül', () => {
    expect(isValidPartNumber('VLV-10234-A1')).toBe(true);
    expect(isValidPartNumber('VLV-10234')).toBe(true);
    expect(isValidPartNumber('vlv-10234')).toBe(false);
    expect(isValidPartNumber('VLV-1023')).toBe(false);
  });

  it('gyártási rendelés: WO- + 7 számjegy', () => {
    expect(isValidWorkOrder('WO-1234567')).toBe(true);
    expect(isValidWorkOrder('WO-123456')).toBe(false);
  });

  it('lot-szám: helyes formátum, létező nap', () => {
    expect(isValidLotNumber('L03-261127-014')).toBe(true);
    expect(isValidLotNumber('L03-240229-001')).toBe(true); // szökőnap
  });

  it.each([
    ['L03-261332-014', 'nem létező nap'],
    ['L03-250229-001', 'február 29. nem szökőévben'],
    ['L00-261127-014', 'nincs 00-s sor'],
    ['L03-261127-000', 'a sorszám 001-től indul'],
    ['L3-261127-014', 'rossz formátum'],
  ])('lot-szám elutasítva: %s (%s)', (value) => {
    expect(isValidLotNumber(value)).toBe(false);
  });

  it('lotLineCode: a lot-számból a sor kódja', () => {
    expect(lotLineCode('L03-261127-014')).toBe('L03');
    expect(lotLineCode('hibás')).toBeUndefined();
  });
});
```

### új: `ds-workspace/projects/ds/src/form-controls/lot-number-input.spec.ts`

```ts
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';

import { DsLotNumberInput, formatLotNumber } from './lot-number-input';

@Component({
  imports: [FormField, DsLotNumberInput],
  template: `<ds-lot-number-input [formField]="f.lot" />`,
})
class SignalHost {
  readonly model = signal({ lot: '' });
  readonly f = form(this.model);
}

@Component({
  imports: [ReactiveFormsModule, DsLotNumberInput],
  template: `<ds-lot-number-input [formControl]="control" />`,
})
class ReactiveHost {
  readonly control = new FormControl('', { nonNullable: true });
}

function typeInto(input: HTMLInputElement, text: string): void {
  input.value = text;
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new Event('blur'));
}

describe('DsLotNumberInput', () => {
  it('formatLotNumber: tagol, a nem számjegyeket és a felesleget eldobja', () => {
    expect(formatLotNumber('03261127014')).toBe('L03-261127-014');
    expect(formatLotNumber('L03 2611 27 014 999')).toBe('L03-261127-014');
    expect(formatLotNumber('0326')).toBe('L03-26');
    expect(formatLotNumber('')).toBe('');
  });

  it('Signal Forms: a modellbe a formázott érték kerül, kilépéskor touched lesz', async () => {
    const fixture = TestBed.createComponent(SignalHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;

    typeInto(input, '03261127014');
    await fixture.whenStable();

    const host = fixture.componentInstance;
    expect(host.model().lot).toBe('L03-261127-014');
    expect(input.value).toBe('L03-261127-014');
    expect(host.f.lot().touched()).toBe(true);
  });

  it('Reactive Formsszal is működik (FormControl), külön adapter nélkül', async () => {
    const fixture = TestBed.createComponent(ReactiveHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;

    typeInto(input, '03261127014');
    await fixture.whenStable();
    expect(fixture.componentInstance.control.value).toBe('L03-261127-014');

    fixture.componentInstance.control.disable();
    await fixture.whenStable();
    expect(input.disabled).toBe(true);
  });
});
```

### új: `ds-workspace/projects/ds/src/button/button.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideNzIconsTesting } from 'ng-zorro-antd/icon/testing';

import { DsButton } from './button';

describe('DsButton', () => {
  async function setup(inputs: Record<string, unknown> = {}) {
    TestBed.configureTestingModule({ providers: [provideNzIconsTesting()] });
    const fixture = TestBed.createComponent(DsButton);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    const pressed = vi.fn();
    fixture.componentInstance.pressed.subscribe(pressed);
    await fixture.whenStable();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button')!;
    return { button, pressed };
  }

  it('a változat NG-Zorro osztályra képződik le, kattintásra pressed', async () => {
    const { button, pressed } = await setup({ variant: 'danger' });
    expect(button.classList).toContain('ant-btn-dangerous');
    button.click();
    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it('letiltva nem jelez', async () => {
    const { button, pressed } = await setup({ disabled: true });
    button.click();
    expect(button.disabled).toBe(true);
    expect(pressed).not.toHaveBeenCalled();
  });
});
```

### új: `ds-workspace/projects/portal/src/app/pages/scrap/scrap.spec.ts`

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
      .flush([{ code: 'L02', name: 'Megmunkálás', status: 'running', target: 1, produced: 0, scrap: 0 }]);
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
});
```

## Parancsok (a fájlok után)

```shell
# a ds-workspace mappában, a tesztfájlok után
npm test             # ds + portal egyszer
npm run test:watch   # ds figyelő módban, élő bemutatáshoz
```

## Ellenőrzés

```shell
npm test   # ds: 14 teszt, portal: 3 teszt – mind zöld
```

## Ha elakad

- `Test timed out in 5000ms` egy `httpResource`-os oldalnál → a kérés kiszolgálása a `whenStable()` után van; tedd elé.

## Lemaradás esetén

```shell
git stash
git checkout step-07-tests
cd ds-workspace
npm install
```

