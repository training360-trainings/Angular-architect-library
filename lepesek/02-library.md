# 2. lépés – `@cherryapp/ds` csomag, belépési pontok, `DsButton`

> **Tag:** `step-02-library` · **Idő:** 1. sáv (09:00–10:30), kb. 25 perc
> **Változások:** `git diff step-01-workspace step-02-library` · [GitHub összevetés](https://github.com/training360-trainings/Angular-architect-library/compare/step-01-workspace...step-02-library)

## Cél

A library valódi csomagnevet kap (`@cherryapp/ds`), és az első **másodlagos belépési pontot** (`@cherryapp/ds/button`). Az app fejlesztéskor a library forrását használja (`tsconfig.json` `paths`).

## Mit mondj el

- Belépési pont = egy sor a library `package.json` `exports` mezőjében + egy `public-api.ts`.
- A `paths` a forráskódra mutat → nincs külön build fejlesztéskor. A CLI alapból a `dist/ds`-re mutatna.
- Saját gomb az `nz-button` köré: a design system dönti el, milyen változatok vannak.
- `ng g c`: a szelektor előtagja (`ds-`) a library `prefix` beállításából jön. A `--path` kell, különben a `src/lib` alá generál. A CLI `Button` osztályt ad; a library-ben `Ds` előtagot használunk (`DsButton`) – a bemásolt teljes tartalom már így van.

## Parancsok (a fájlok előtt)

```shell
# a ds-workspace mappában
# komponens: a CLI hozza létre a mappát és a fájlt, a library előtagjával (ds-button)
npx ng g c button --project ds --path projects/ds/src/button --flat --inline-template --inline-style --skip-tests
# a generált projects/ds/src/lib mappa törölhető
```

## Fájlok

Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.

### módosítás: `ds-workspace/projects/ds/package.json`

```diff
@@ -1,12 +1,16 @@
 {
-  "name": "ds",
-  "version": "0.0.1",
+  "name": "@cherryapp/ds",
+  "version": "0.1.0",
+  "description": "Gyártósori design system – NG-Zorro alapú Angular komponensek (képzési példa)",
+  "license": "MIT",
   "peerDependencies": {
     "@angular/common": "^22.3.0",
-    "@angular/core": "^22.3.0"
+    "@angular/core": "^22.3.0",
+    "ng-zorro-antd": "^22.2.1"
   },
   "sideEffects": false,
   "exports": {
-    ".": "./src/public-api.ts"
+    ".": "./src/public-api.ts",
+    "./button": "./src/button/public-api.ts"
   }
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
    "ng-zorro-antd": "^22.2.1"
  },
  "sideEffects": false,
  "exports": {
    ".": "./src/public-api.ts",
    "./button": "./src/button/public-api.ts"
  }
}
```

### törlés: `ds-workspace/projects/ds/src/lib/ds.ts`

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/ds/src/public-api.ts`

```ts
/*
 * @cherryapp/ds – elsődleges belépési pont.
 *
 * A komponensek másodlagos belépési pontokon érhetők el (pl. `@cherryapp/ds/button`),
 * így az alkalmazás csak azt húzza be, amit ténylegesen importál.
 */
export const DS_VERSION = '0.1.0';
```

### új: `ds-workspace/projects/ds/src/button/public-api.ts`

```ts
export * from './button';
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/ds/src/button/button.ts`

```ts
import { Component, computed, input, output } from '@angular/core';
import { NzButtonModule, NzButtonType } from 'ng-zorro-antd/button';

/** A design system által engedélyezett gombváltozatok. */
export type DsButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';

/**
 * Egységes gomb az NG-Zorro `nz-button` köré.
 *
 * Miért nem használjuk közvetlenül az `nz-button`-t? Mert így a design system dönti el,
 * milyen változatok léteznek, és egy helyen lehet változtatni rajtuk.
 *
 * @example
 * <ds-button variant="danger" (pressed)="delete()">Törlés</ds-button>
 */
@Component({
  selector: 'ds-button',
  imports: [NzButtonModule],
  template: `
    <button
      nz-button
      [nzType]="nzType()"
      [nzDanger]="variant() === 'danger'"
      [type]="type()"
      [disabled]="disabled()"
      (click)="onClick()"
    >
      <ng-content />
    </button>
  `,
})
export class DsButton {
  readonly variant = input<DsButtonVariant>('primary');
  readonly type = input<'button' | 'submit'>('button');
  readonly disabled = input(false);

  /** Kattintáskor jelez (letiltott állapotban nem). */
  readonly pressed = output<void>();

  protected readonly nzType = computed<NzButtonType>(() => {
    switch (this.variant()) {
      case 'secondary':
        return 'default';
      case 'link':
        return 'link';
      default:
        return 'primary';
    }
  });

  protected onClick(): void {
    if (!this.disabled()) {
      this.pressed.emit();
    }
  }
}
```

### módosítás: `ds-workspace/tsconfig.json`

```diff
@@ -5,5 +5,6 @@
   "compilerOptions": {
     "paths": {
-      "ds": ["./dist/ds"]
+      "@cherryapp/ds": ["./projects/ds/src/public-api.ts"],
+      "@cherryapp/ds/*": ["./projects/ds/src/*/public-api.ts"]
     },
     "noImplicitOverride": true,
```

Teljes új tartalom (ezzel felülírható a fájl):

```json
/* To learn more about Typescript configuration file: https://www.typescriptlang.org/docs/handbook/tsconfig-json.html. */
/* To learn more about Angular compiler options: https://angular.dev/reference/configs/angular-compiler-options. */
{
  "compileOnSave": false,
  "compilerOptions": {
    "paths": {
      "@cherryapp/ds": ["./projects/ds/src/public-api.ts"],
      "@cherryapp/ds/*": ["./projects/ds/src/*/public-api.ts"]
    },
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "experimentalDecorators": true,
    "importHelpers": true,
    "target": "ES2022",
    "module": "preserve"
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true
  },
  "files": [],
  "references": [
    {
      "path": "./projects/ds/tsconfig.lib.json"
    },
    {
      "path": "./projects/ds/tsconfig.spec.json"
    },
    {
      "path": "./projects/portal/tsconfig.app.json"
    },
    {
      "path": "./projects/portal/tsconfig.spec.json"
    }
  ]
}
```

### módosítás: `ds-workspace/package.json`

```diff
@@ -4,8 +4,9 @@
   "scripts": {
     "ng": "ng",
-    "start": "ng serve",
-    "build": "ng build",
-    "watch": "ng build --watch --configuration development",
-    "test": "ng test"
+    "start": "ng serve portal",
+    "build": "ng build ds && ng build portal",
+    "build:ds": "ng build ds",
+    "watch:ds": "ng build ds --watch --configuration development",
+    "test": "ng test portal --watch=false"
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
    "test": "ng test portal --watch=false"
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

### módosítás: `ds-workspace/projects/portal/src/app/pages/home/home.ts`

```diff
@@ -1,6 +1,8 @@
-import { Component } from '@angular/core';
+import { Component, signal } from '@angular/core';
+import { DsButton } from '@cherryapp/ds/button';
 
 @Component({
   selector: 'app-home',
+  imports: [DsButton],
   template: `
     <h1>Gyártósor portál</h1>
@@ -10,5 +12,24 @@ import { Component } from '@angular/core';
       lépéseivel együtt bővülnek.
     </p>
+
+    <h2>Gombok</h2>
+    <div class="row">
+      <ds-button (pressed)="starts.set(starts() + 1)">Sor indítása</ds-button>
+      <ds-button variant="secondary">Szünet</ds-button>
+      <ds-button variant="danger">Vészleállítás</ds-button>
+      <ds-button variant="link">Súgó</ds-button>
+      <ds-button [disabled]="true">Letiltva</ds-button>
+    </div>
+    <p>Indítások száma: {{ starts() }}</p>
+  `,
+  styles: `
+    .row {
+      display: flex;
+      flex-wrap: wrap;
+      gap: 0.5rem;
+    }
   `,
 })
-export class Home {}
+export class Home {
+  protected readonly starts = signal(0);
+}
```

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { Component, signal } from '@angular/core';
import { DsButton } from '@cherryapp/ds/button';

@Component({
  selector: 'app-home',
  imports: [DsButton],
  template: `
    <h1>Gyártósor portál</h1>
    <p>
      Egy kitalált gyár üzemi alkalmazása: sorok állapota, selejtrögzítés, műszakátadás. A
      <code>&#64;cherryapp/ds</code> design system library-t használja, a menüpontok a tanfolyam
      lépéseivel együtt bővülnek.
    </p>

    <h2>Gombok</h2>
    <div class="row">
      <ds-button (pressed)="starts.set(starts() + 1)">Sor indítása</ds-button>
      <ds-button variant="secondary">Szünet</ds-button>
      <ds-button variant="danger">Vészleállítás</ds-button>
      <ds-button variant="link">Súgó</ds-button>
      <ds-button [disabled]="true">Letiltva</ds-button>
    </div>
    <p>Indítások száma: {{ starts() }}</p>
  `,
  styles: `
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
  `,
})
export class Home {
  protected readonly starts = signal(0);
}
```

## Parancsok (a fájlok után)

```shell
npm run build:ds          # a lenti package.json scriptekkel; előtte: npx ng build ds
```

## Ellenőrzés

```shell
npm run build:ds   # dist/ds: fesm2022/cherryapp-ds-button.mjs is
npm start          # Kezdőlap: 5 gomb, a kattintásszámláló nő
```

## Ha elakad

- `Cannot find module '@cherryapp/ds/button'` → a `tsconfig.json` `paths` két sora hiányzik, vagy újra kell indítani az `npm start`-ot.

## Lemaradás esetén

```shell
git stash
git checkout step-02-library
cd ds-workspace
npm install
```

