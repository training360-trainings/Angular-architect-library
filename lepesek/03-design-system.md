# 3. lépés – Design system NG-Zorrón: `provideDs()`, téma, tokenek, `DsFormField`, `DsStatusBadge`

> **Tag:** `step-03-design-system` · **Idő:** 2. sáv (10:40–12:10), 90 perc
> **Változások:** `git diff step-02-library step-03-design-system` · [GitHub összevetés](https://github.com/training360-trainings/Angular-architect-library/compare/step-02-library...step-03-design-system)

## Cél

Egy helyen beállítható design system (`provideDs()`), design tokenek CSS változókkal, futás közben váltható márkaszín és sötét mód, valamint két saját komponens: űrlapmező-keret és Andon állapotjelző.

## Mit mondj el

- Témázás vagy saját komponens? Ha csak szín/méret/nyelv változik: téma. Ha korlátozni vagy több elemet egységbe zárni kell: saját komponens.
- `DS_CONFIG` `InjectionToken` alapértékkel → a komponensek `provideDs()` nélkül (tesztben) is működnek.
- A `[formField]` CVA-s NG-Zorro elemekkel (itt `nz-radio-group`) is működik.
- Sötét mód: csarnoki kijelzőn, tableten ez a valódi érv.

## Parancsok (a fájlok előtt)

```shell
# a ds-workspace mappában
# nem komponens mappák (config, tokenek)
mkdir projects/ds/src/core
mkdir projects/ds/src/styles
# (mkdir: PowerShellben így jó; a régi cmd-ben fordított perjel kell: mkdir projects\ds\src\core)
# komponensek
npx ng g c form-field --project ds --path projects/ds/src/form-field --flat --inline-template --inline-style --skip-tests
npx ng g c status-badge --project ds --path projects/ds/src/status --flat --inline-template --inline-style --skip-tests
npx ng g c pages/settings --project portal --inline-template --inline-style --skip-tests
```

## Fájlok

Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.

### módosítás: `ds-workspace/projects/ds/package.json`

```diff
@@ -7,4 +7,6 @@
     "@angular/common": "^22.3.0",
     "@angular/core": "^22.3.0",
+    "@angular/forms": "^22.3.0",
+    "@ant-design/icons-angular": "^22.0.0",
     "ng-zorro-antd": "^22.2.1"
   },
@@ -12,5 +14,9 @@
   "exports": {
     ".": "./src/public-api.ts",
-    "./button": "./src/button/public-api.ts"
+    "./core": "./src/core/public-api.ts",
+    "./button": "./src/button/public-api.ts",
+    "./form-field": "./src/form-field/public-api.ts",
+    "./status": "./src/status/public-api.ts",
+    "./styles/tokens.css": "./styles/tokens.css"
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
    "./styles/tokens.css": "./styles/tokens.css"
  }
}
```

### új: `ds-workspace/projects/ds/src/core/ds-config.ts`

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

### új: `ds-workspace/projects/ds/src/core/provide-ds.ts`

```ts
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { CheckCircleOutline, LoadingOutline } from '@ant-design/icons-angular/icons';
import { provideNzConfig } from 'ng-zorro-antd/core/config';
import { hu_HU, provideNzI18n } from 'ng-zorro-antd/i18n';
import { provideNzIcons } from 'ng-zorro-antd/icon';

import { DEFAULT_DS_CONFIG, DEFAULT_ERROR_MESSAGES, DS_CONFIG, DsConfig, DsOptions } from './ds-config';

/** A design system saját komponensei által használt ikonok. */
const DS_ICONS = [LoadingOutline, CheckCircleOutline];

/**
 * A design system egyetlen belépési pontja az alkalmazás konfigurációjában.
 *
 * Egy helyen állítja be az NG-Zorrót (téma, magyar nyelv, ikonok) és a saját beállításainkat,
 * így minden alkalmazás ugyanúgy néz ki, és ugyanazokat a hibaüzeneteket mutatja.
 *
 * @example
 * export const appConfig: ApplicationConfig = {
 *   providers: [provideDs({ primaryColor: '#0b5cad', icons: [HomeOutline] })],
 * };
 */
export function provideDs(options: DsOptions = {}): EnvironmentProviders {
  const { icons = [], errorMessages, ...rest } = options;
  const config: DsConfig = {
    ...DEFAULT_DS_CONFIG,
    ...rest,
    errorMessages: { ...DEFAULT_ERROR_MESSAGES, ...errorMessages },
  };

  return makeEnvironmentProviders([
    { provide: DS_CONFIG, useValue: config },
    provideNzConfig({ theme: { primaryColor: config.primaryColor } }),
    provideNzI18n(hu_HU),
    provideNzIcons([...DS_ICONS, ...icons]),
  ]);
}
```

### új: `ds-workspace/projects/ds/src/core/theme.ts`

```ts
import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { NzConfigService } from 'ng-zorro-antd/core/config';

import { DS_CONFIG } from './ds-config';

export type DsThemeMode = 'light' | 'dark';

const DARK_LINK_ID = 'ds-dark-theme';

/**
 * Futás közbeni témaváltás: márkaszín és világos/sötét mód.
 *
 * - A márkaszínt az NG-Zorro CSS változós témája (`ng-zorro-antd.variable.css`) kezeli.
 * - A sötét módhoz az NG-Zorro sötét CSS-ét töltjük be, a saját tokenjeink pedig
 *   a `<html data-theme="dark">` attribútumra váltanak (ld. `styles/tokens.css`).
 */
@Injectable({ providedIn: 'root' })
export class DsTheme {
  private readonly config = inject(DS_CONFIG);
  private readonly nzConfig = inject(NzConfigService);
  private readonly document = inject(DOCUMENT);

  readonly mode = signal<DsThemeMode>('light');
  readonly primaryColor = signal(this.config.primaryColor);

  constructor() {
    effect(() => {
      this.nzConfig.set('theme', { primaryColor: this.primaryColor() });
    });

    effect(() => {
      const dark = this.mode() === 'dark';
      this.document.documentElement.dataset['theme'] = this.mode();
      this.toggleDarkStylesheet(dark);
    });
  }

  private toggleDarkStylesheet(enabled: boolean): void {
    const existing = this.document.getElementById(DARK_LINK_ID);
    if (!enabled) {
      existing?.remove();
      return;
    }
    if (!existing) {
      const link = this.document.createElement('link');
      link.id = DARK_LINK_ID;
      link.rel = 'stylesheet';
      link.href = this.config.darkThemeHref;
      this.document.head.appendChild(link);
    }
  }
}
```

### új: `ds-workspace/projects/ds/src/core/public-api.ts`

```ts
export * from './ds-config';
export * from './provide-ds';
export * from './theme';
```

### új: `ds-workspace/projects/ds/src/styles/tokens.css`

```css
/*
 * @cherryapp/ds – design tokenek.
 *
 * A saját komponensek és az alkalmazások ezeket a CSS változókat használják,
 * így a téma egy helyen változtatható. Betöltés az alkalmazás angular.json "styles" tömbjében:
 *   "node_modules/@cherryapp/ds/styles/tokens.css"
 */
:root {
  --ds-space-1: 4px;
  --ds-space-2: 8px;
  --ds-space-3: 16px;
  --ds-space-4: 24px;
  --ds-radius: 6px;

  --ds-color-text: rgba(0, 0, 0, 0.88);
  --ds-color-text-muted: rgba(0, 0, 0, 0.45);
  --ds-color-surface: #ffffff;
  --ds-color-background: #f5f5f5;
  --ds-color-border: #d9d9d9;

  /* Állapotszínek (Andon) */
  --ds-status-running: #2e7d32;
  --ds-status-stopped: #ad6800;
  --ds-status-fault: #cf1322;
  --ds-status-maintenance: #1d39c4;
}

:root[data-theme='dark'] {
  --ds-color-text: rgba(255, 255, 255, 0.85);
  --ds-color-text-muted: rgba(255, 255, 255, 0.45);
  --ds-color-surface: #141414;
  --ds-color-background: #000000;
  --ds-color-border: #424242;

  --ds-status-running: #73d13d;
  --ds-status-stopped: #ffc53d;
  --ds-status-fault: #ff4d4f;
  --ds-status-maintenance: #597ef7;
}
```

### módosítás: `ds-workspace/angular.json`

```diff
@@ -16,5 +16,12 @@
           "builder": "@angular/build:library",
           "options": {
-            "tsConfig": "projects/ds/tsconfig.lib.json"
+            "tsConfig": "projects/ds/tsconfig.lib.json",
+            "assets": [
+              {
+                "glob": "**/*.css",
+                "input": "projects/ds/src/styles",
+                "output": "styles"
+              }
+            ]
           },
           "configurations": {
@@ -51,8 +58,14 @@
                 "glob": "**/*",
                 "input": "projects/portal/public"
+              },
+              {
+                "glob": "ng-zorro-antd.dark.min.css",
+                "input": "node_modules/ng-zorro-antd",
+                "output": "themes"
               }
             ],
             "styles": [
               "node_modules/ng-zorro-antd/ng-zorro-antd.variable.min.css",
+              "projects/ds/src/styles/tokens.css",
               "projects/portal/src/styles.css"
             ]
```

Teljes új tartalom (ezzel felülírható a fájl):

```json
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "packageManager": "npm"
  },
  "newProjectRoot": "projects",
  "projects": {
    "ds": {
      "projectType": "library",
      "root": "projects/ds",
      "sourceRoot": "projects/ds",
      "prefix": "ds",
      "architect": {
        "build": {
          "builder": "@angular/build:library",
          "options": {
            "tsConfig": "projects/ds/tsconfig.lib.json",
            "assets": [
              {
                "glob": "**/*.css",
                "input": "projects/ds/src/styles",
                "output": "styles"
              }
            ]
          },
          "configurations": {
            "production": {},
            "development": {
              "compilationMode": "full",
              "declarationMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "test": {
          "builder": "@angular/build:unit-test",
          "options": {
            "tsConfig": "projects/ds/tsconfig.spec.json"
          }
        }
      }
    },
    "portal": {
      "projectType": "application",
      "schematics": {},
      "root": "projects/portal",
      "sourceRoot": "projects/portal/src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular/build:application",
          "options": {
            "browser": "projects/portal/src/main.ts",
            "tsConfig": "projects/portal/tsconfig.app.json",
            "assets": [
              {
                "glob": "**/*",
                "input": "projects/portal/public"
              },
              {
                "glob": "ng-zorro-antd.dark.min.css",
                "input": "node_modules/ng-zorro-antd",
                "output": "themes"
              }
            ],
            "styles": [
              "node_modules/ng-zorro-antd/ng-zorro-antd.variable.min.css",
              "projects/ds/src/styles/tokens.css",
              "projects/portal/src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "1.2MB",
                  "maximumError": "2MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "4kB",
                  "maximumError": "8kB"
                }
              ],
              "outputHashing": "all"
            },
            "development": {
              "optimization": false,
              "extractLicenses": false,
              "sourceMap": true
            }
          },
          "defaultConfiguration": "production"
        },
        "serve": {
          "builder": "@angular/build:dev-server",
          "configurations": {
            "production": {
              "buildTarget": "portal:build:production"
            },
            "development": {
              "buildTarget": "portal:build:development"
            }
          },
          "defaultConfiguration": "development"
        },
        "test": {
          "builder": "@angular/build:unit-test"
        }
      }
    }
  }
}
```

### módosítás: `ds-workspace/projects/ds/src/button/button.ts`

```diff
@@ -1,4 +1,5 @@
 import { Component, computed, input, output } from '@angular/core';
 import { NzButtonModule, NzButtonType } from 'ng-zorro-antd/button';
+import { NzIconDirective } from 'ng-zorro-antd/icon';
 
 /** A design system által engedélyezett gombváltozatok. */
@@ -12,9 +13,9 @@ export type DsButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';
  *
  * @example
- * <ds-button variant="danger" (pressed)="delete()">Törlés</ds-button>
+ * <ds-button variant="danger" icon="delete" (pressed)="delete()">Törlés</ds-button>
  */
 @Component({
   selector: 'ds-button',
-  imports: [NzButtonModule],
+  imports: [NzButtonModule, NzIconDirective],
   template: `
     <button
@@ -24,6 +25,10 @@ export type DsButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';
       [type]="type()"
       [disabled]="disabled()"
+      [nzLoading]="loading()"
       (click)="onClick()"
     >
+      @if (icon() && !loading()) {
+        <nz-icon [nzType]="icon()!" />
+      }
       <ng-content />
     </button>
@@ -34,4 +39,8 @@ export class DsButton {
   readonly type = input<'button' | 'submit'>('button');
   readonly disabled = input(false);
+  /** Folyamatban lévő művelet: pörgő ikon, és a gomb nem kattintható. */
+  readonly loading = input(false);
+  /** NG-Zorro ikon neve (pl. `save`). Az ikont az alkalmazásnak regisztrálnia kell. */
+  readonly icon = input<string>();
 
   /** Kattintáskor jelez (letiltott állapotban nem). */
@@ -50,5 +59,5 @@ export class DsButton {
 
   protected onClick(): void {
-    if (!this.disabled()) {
+    if (!this.disabled() && !this.loading()) {
       this.pressed.emit();
     }
```

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { Component, computed, input, output } from '@angular/core';
import { NzButtonModule, NzButtonType } from 'ng-zorro-antd/button';
import { NzIconDirective } from 'ng-zorro-antd/icon';

/** A design system által engedélyezett gombváltozatok. */
export type DsButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';

/**
 * Egységes gomb az NG-Zorro `nz-button` köré.
 *
 * Miért nem használjuk közvetlenül az `nz-button`-t? Mert így a design system dönti el,
 * milyen változatok léteznek, és egy helyen lehet változtatni rajtuk.
 *
 * @example
 * <ds-button variant="danger" icon="delete" (pressed)="delete()">Törlés</ds-button>
 */
@Component({
  selector: 'ds-button',
  imports: [NzButtonModule, NzIconDirective],
  template: `
    <button
      nz-button
      [nzType]="nzType()"
      [nzDanger]="variant() === 'danger'"
      [type]="type()"
      [disabled]="disabled()"
      [nzLoading]="loading()"
      (click)="onClick()"
    >
      @if (icon() && !loading()) {
        <nz-icon [nzType]="icon()!" />
      }
      <ng-content />
    </button>
  `,
})
export class DsButton {
  readonly variant = input<DsButtonVariant>('primary');
  readonly type = input<'button' | 'submit'>('button');
  readonly disabled = input(false);
  /** Folyamatban lévő művelet: pörgő ikon, és a gomb nem kattintható. */
  readonly loading = input(false);
  /** NG-Zorro ikon neve (pl. `save`). Az ikont az alkalmazásnak regisztrálnia kell. */
  readonly icon = input<string>();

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
    if (!this.disabled() && !this.loading()) {
      this.pressed.emit();
    }
  }
}
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/ds/src/form-field/form-field.ts`

```ts
import { Component, computed, inject, input } from '@angular/core';
import { FieldTree, ValidationError } from '@angular/forms/signals';
import { NzFormModule } from 'ng-zorro-antd/form';

import { DS_CONFIG } from '@cherryapp/ds/core';

/**
 * Egységes űrlapmező-keret: címke, segédszöveg, hibaüzenet.
 *
 * A Signal Forms mezőből (`[field]`) olvassa a kötelezőséget és a hibákat,
 * a hibaüzenetet pedig a `provideDs({ errorMessages })` beállításból veszi.
 *
 * @example
 * <ds-form-field label="E-mail" [field]="form.email" for="email">
 *   <input nz-input id="email" [formField]="form.email" />
 * </ds-form-field>
 */
@Component({
  selector: 'ds-form-field',
  imports: [NzFormModule],
  template: `
    <nz-form-item>
      <nz-form-label [nzFor]="for()" [nzRequired]="required()">{{ label() }}</nz-form-label>
      <nz-form-control
        [nzValidateStatus]="showError() ? 'error' : ''"
        [nzErrorTip]="errorText()"
        [nzExtra]="hint()"
      >
        <ng-content />
      </nz-form-control>
    </nz-form-item>
  `,
})
export class DsFormField {
  private readonly config = inject(DS_CONFIG);

  readonly label = input.required<string>();
  /** A Signal Forms mező, amelynek az állapotát mutatjuk. */
  readonly field = input<FieldTree<unknown>>();
  /** A belső input `id`-ja (a címke erre mutat). */
  readonly for = input<string>();
  readonly hint = input<string>();

  private readonly state = computed(() => this.field()?.());

  protected readonly required = computed(() => this.state()?.required() ?? false);

  protected readonly showError = computed(() => {
    const state = this.state();
    return !!state && state.touched() && state.invalid();
  });

  protected readonly errorText = computed(() => {
    const error = this.state()?.errors()[0];
    return error ? this.message(error) : '';
  });

  private message(error: ValidationError): string {
    if (error.message) {
      return error.message;
    }
    const template = this.config.errorMessages[error.kind] ?? error.kind;
    return template.replace(/\{(\w+)\}/g, (_, key: string) =>
      String((error as unknown as Record<string, unknown>)[key] ?? ''),
    );
  }
}
```

### új: `ds-workspace/projects/ds/src/form-field/public-api.ts`

```ts
export * from './form-field';
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/ds/src/status/status-badge.ts`

```ts
import { Component, computed, input } from '@angular/core';

/** Egy gép vagy gyártósor állapota. */
export type DsStatus = 'running' | 'stopped' | 'fault' | 'maintenance';

const LABELS: Record<DsStatus, string> = {
  running: 'Fut',
  stopped: 'Áll',
  fault: 'Hiba',
  maintenance: 'Karbantartás',
};

/**
 * Állapotjelző (Andon-színek) – tisztán megjelenítő komponens.
 *
 * Nincs mögötte NG-Zorro komponens: a színeket a design tokenek adják
 * (`--ds-status-*`), így világos és sötét módban is egységes.
 *
 * @example
 * <ds-status-badge status="fault" />
 */
@Component({
  selector: 'ds-status-badge',
  host: {
    role: 'status',
    '[attr.aria-label]': '"Állapot: " + text()',
    '[attr.data-status]': 'status()',
  },
  template: `<span class="dot" aria-hidden="true"></span>{{ text() }}`,
  styles: `
    :host {
      --_color: var(--ds-status-stopped);
      display: inline-flex;
      align-items: center;
      gap: var(--ds-space-2);
      padding: 2px var(--ds-space-2);
      border-radius: var(--ds-radius);
      border: 1px solid var(--_color);
      color: var(--_color);
      font-weight: 600;
      line-height: 1.6;
      white-space: nowrap;
    }
    :host([data-status='running']) {
      --_color: var(--ds-status-running);
    }
    :host([data-status='fault']) {
      --_color: var(--ds-status-fault);
    }
    :host([data-status='maintenance']) {
      --_color: var(--ds-status-maintenance);
    }
    .dot {
      width: 0.6em;
      height: 0.6em;
      border-radius: 50%;
      background: var(--_color);
    }
    :host([data-status='fault']) .dot {
      animation: ds-pulse 1s ease-in-out infinite;
    }
    @keyframes ds-pulse {
      50% {
        opacity: 0.2;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host([data-status='fault']) .dot {
        animation: none;
      }
    }
  `,
})
export class DsStatusBadge {
  readonly status = input.required<DsStatus>();
  /** Saját felirat; alapból a magyar állapotnév. */
  readonly label = input<string>();

  protected readonly text = computed(() => this.label() ?? LABELS[this.status()]);
}
```

### új: `ds-workspace/projects/ds/src/status/public-api.ts`

```ts
export * from './status-badge';
```

### módosítás: `ds-workspace/projects/portal/src/app/app.config.ts`

```diff
@@ -2,7 +2,6 @@ import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/
 import { provideHttpClient } from '@angular/common/http';
 import { provideRouter, withComponentInputBinding } from '@angular/router';
-import { HomeOutline } from '@ant-design/icons-angular/icons';
-import { provideNzI18n, hu_HU } from 'ng-zorro-antd/i18n';
-import { provideNzIcons } from 'ng-zorro-antd/icon';
+import { HomeOutline, PlayCircleOutline, SettingOutline } from '@ant-design/icons-angular/icons';
+import { provideDs } from '@cherryapp/ds/core';
 
 import { routes } from './app.routes';
@@ -13,8 +12,9 @@ export const appConfig: ApplicationConfig = {
     provideRouter(routes, withComponentInputBinding()),
     provideHttpClient(),
-    // NG-Zorro: magyar nyelvű komponensszövegek (dátumválasztó, lapozó stb.)
-    provideNzI18n(hu_HU),
-    // Csak a használt ikonokat regisztráljuk, így azok kerülnek a bundle-be
-    provideNzIcons([HomeOutline]),
+    // Design system: NG-Zorro téma, magyar nyelv, ikonok, hibaüzenetek – egy helyen
+    provideDs({
+      primaryColor: '#0b5cad',
+      icons: [HomeOutline, SettingOutline, PlayCircleOutline],
+    }),
   ],
 };
```

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { HomeOutline, PlayCircleOutline, SettingOutline } from '@ant-design/icons-angular/icons';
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
      icons: [HomeOutline, SettingOutline, PlayCircleOutline],
    }),
  ],
};
```

### módosítás: `ds-workspace/projects/portal/src/styles.css`

```diff
@@ -1,4 +1,6 @@
-/* Globális stílusok. Az NG-Zorro CSS-t az angular.json "styles" tömbje tölti be. */
+/* Globális stílusok. Az NG-Zorro CSS-t és a design tokeneket az angular.json "styles" tömbje tölti be. */
 body {
   margin: 0;
+  background: var(--ds-color-background);
+  color: var(--ds-color-text);
 }
```

Teljes új tartalom (ezzel felülírható a fájl):

```css
/* Globális stílusok. Az NG-Zorro CSS-t és a design tokeneket az angular.json "styles" tömbje tölti be. */
body {
  margin: 0;
  background: var(--ds-color-background);
  color: var(--ds-color-text);
}
```

### módosítás: `ds-workspace/projects/portal/src/app/pages/home/home.ts`

```diff
@@ -1,8 +1,9 @@
 import { Component, signal } from '@angular/core';
 import { DsButton } from '@cherryapp/ds/button';
+import { DsStatusBadge } from '@cherryapp/ds/status';
 
 @Component({
   selector: 'app-home',
-  imports: [DsButton],
+  imports: [DsButton, DsStatusBadge],
   template: `
     <h1>Gyártósor portál</h1>
@@ -15,11 +16,21 @@ import { DsButton } from '@cherryapp/ds/button';
     <h2>Gombok</h2>
     <div class="row">
-      <ds-button (pressed)="starts.set(starts() + 1)">Sor indítása</ds-button>
+      <ds-button icon="play-circle" (pressed)="starts.set(starts() + 1)">Sor indítása</ds-button>
       <ds-button variant="secondary">Szünet</ds-button>
       <ds-button variant="danger">Vészleállítás</ds-button>
       <ds-button variant="link">Súgó</ds-button>
       <ds-button [disabled]="true">Letiltva</ds-button>
+      <ds-button [loading]="true">Mentés…</ds-button>
     </div>
     <p>Indítások száma: {{ starts() }}</p>
+
+    <h2>Állapotjelzők</h2>
+    <div class="row">
+      <ds-status-badge status="running" />
+      <ds-status-badge status="stopped" />
+      <ds-status-badge status="fault" />
+      <ds-status-badge status="maintenance" />
+      <ds-status-badge status="stopped" label="Anyaghiány" />
+    </div>
   `,
   styles: `
@@ -28,4 +39,5 @@ import { DsButton } from '@cherryapp/ds/button';
       flex-wrap: wrap;
       gap: 0.5rem;
+      align-items: center;
     }
   `,
```

Teljes új tartalom (ezzel felülírható a fájl):

```ts
import { Component, signal } from '@angular/core';
import { DsButton } from '@cherryapp/ds/button';
import { DsStatusBadge } from '@cherryapp/ds/status';

@Component({
  selector: 'app-home',
  imports: [DsButton, DsStatusBadge],
  template: `
    <h1>Gyártósor portál</h1>
    <p>
      Egy kitalált gyár üzemi alkalmazása: sorok állapota, selejtrögzítés, műszakátadás. A
      <code>&#64;cherryapp/ds</code> design system library-t használja, a menüpontok a tanfolyam
      lépéseivel együtt bővülnek.
    </p>

    <h2>Gombok</h2>
    <div class="row">
      <ds-button icon="play-circle" (pressed)="starts.set(starts() + 1)">Sor indítása</ds-button>
      <ds-button variant="secondary">Szünet</ds-button>
      <ds-button variant="danger">Vészleállítás</ds-button>
      <ds-button variant="link">Súgó</ds-button>
      <ds-button [disabled]="true">Letiltva</ds-button>
      <ds-button [loading]="true">Mentés…</ds-button>
    </div>
    <p>Indítások száma: {{ starts() }}</p>

    <h2>Állapotjelzők</h2>
    <div class="row">
      <ds-status-badge status="running" />
      <ds-status-badge status="stopped" />
      <ds-status-badge status="fault" />
      <ds-status-badge status="maintenance" />
      <ds-status-badge status="stopped" label="Anyaghiány" />
    </div>
  `,
  styles: `
    .row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: center;
    }
  `,
})
export class Home {
  protected readonly starts = signal(0);
}
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/pages/settings/settings.ts`

```ts
import { Component, effect, inject, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { DsTheme, DsThemeMode } from '@cherryapp/ds/core';
import { DsFormField } from '@cherryapp/ds/form-field';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzRadioModule } from 'ng-zorro-antd/radio';

interface SettingsModel {
  mode: DsThemeMode;
  primaryColor: string;
}

@Component({
  selector: 'app-settings',
  imports: [FormField, DsFormField, NzFormModule, NzRadioModule],
  template: `
    <h1>Beállítások</h1>

    <form nz-form nzLayout="vertical">
      <ds-form-field label="Megjelenés" [field]="settings.mode">
        <!-- Az nz-radio-group ControlValueAccessor: a [formField] ezzel is működik -->
        <nz-radio-group [formField]="settings.mode">
          <label nz-radio-button nzValue="light">Világos</label>
          <label nz-radio-button nzValue="dark">Sötét</label>
        </nz-radio-group>
      </ds-form-field>

      <ds-form-field
        label="Márkaszín"
        for="primaryColor"
        hint="Az NG-Zorro komponensek azonnal átszíneződnek."
        [field]="settings.primaryColor"
      >
        <input id="primaryColor" type="color" [formField]="settings.primaryColor" />
      </ds-form-field>
    </form>
  `,
})
export class Settings {
  private readonly theme = inject(DsTheme);

  private readonly model = signal<SettingsModel>({
    mode: this.theme.mode(),
    primaryColor: this.theme.primaryColor(),
  });

  protected readonly settings = form(this.model, (path) => {
    required(path.primaryColor);
  });

  constructor() {
    // Az űrlap értéke azonnal a témába kerül
    effect(() => {
      const { mode, primaryColor } = this.model();
      this.theme.mode.set(mode);
      this.theme.primaryColor.set(primaryColor);
    });
  }
}
```

### módosítás: `ds-workspace/projects/portal/src/app/app.routes.ts`

```diff
@@ -7,4 +7,9 @@ export const routes: Routes = [
     loadComponent: () => import('./pages/home/home').then((m) => m.Home),
   },
+  {
+    path: 'beallitasok',
+    title: 'Beállítások – Gyártósor portál',
+    loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
+  },
   { path: '**', redirectTo: '' },
 ];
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
    path: 'beallitasok',
    title: 'Beállítások – Gyártósor portál',
    loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
  },
  { path: '**', redirectTo: '' },
];
```

### módosítás: `ds-workspace/projects/portal/src/app/app.ts`

```diff
@@ -18,4 +18,7 @@ interface MenuItem {
 })
 export class App {
-  protected readonly menu: MenuItem[] = [{ path: '/', label: 'Kezdőlap', icon: 'home' }];
+  protected readonly menu: MenuItem[] = [
+    { path: '/', label: 'Kezdőlap', icon: 'home' },
+    { path: '/beallitasok', label: 'Beállítások', icon: 'setting' },
+  ];
 }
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
    { path: '/beallitasok', label: 'Beállítások', icon: 'setting' },
  ];
}
```

## Ellenőrzés

```shell
npm start   # Kezdőlap: állapotjelzők (a „Hiba” villog); Beállítások: sötét mód és márkaszín azonnal vált
npm run build:ds   # dist/ds/styles/tokens.css is ott van
```

## Ha elakad

- A sötét mód nem vált → az `angular.json` portal `assets` részéből hiányzik a `ng-zorro-antd.dark.min.css` (output: `themes`).
- Ikon hiányzik → az app ikonjait a `provideDs({ icons: [...] })` kapja (a `provideNzIcons` nem halmozódik).

## Lemaradás esetén

```shell
git stash
git checkout step-03-design-system
cd ds-workspace
npm install
```

