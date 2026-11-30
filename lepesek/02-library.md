# 2. lépés – `@cherryapp/ds` csomag, belépési pontok, `DsButton`

> **Tag:** `step-02-library` · **Idő:** 1. sáv (09:00–10:30), kb. 25 perc
> **Változások:** `git diff step-01-workspace step-02-library` · [GitHub összevetés](https://github.com/training360-trainings/Angular-architect-library/compare/step-01-workspace...step-02-library)

## Cél

A library valódi csomagnevet kap (`@cherryapp/ds`), és az első **másodlagos belépési pontot** (`@cherryapp/ds/button`). Az app fejlesztéskor a library forrását használja (`tsconfig.json` `paths`).

## Mit mondj el

- Belépési pont = egy sor a library `package.json` `exports` mezőjében + egy `public-api.ts`.
- A `paths` a forráskódra mutat → nincs külön build fejlesztéskor. A CLI alapból a `dist/ds`-re mutatna.
- Saját gomb az `nz-button` köré: a design system dönti el, milyen változatok vannak.

## Parancsok

```shell
# a ds-workspace mappában (a mappát a VS Code is létrehozza, ha új fájlt veszel fel benne)
mkdir projects/ds/src/button
# a generált projects/ds/src/lib mappa törölhető
npm run build:ds          # a package.json scriptjei után; előtte: npx ng build ds
```

## Fájlok

Sorrendben; `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő).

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

### új: `ds-workspace/projects/ds/src/button/button.ts`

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

