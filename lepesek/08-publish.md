# 8. lépés – Publikálás és a Raktári átvétel (fogyasztó app)

> **Tag:** `step-08-publish` · **Idő:** 4. sáv (14:40–16:10), kb. 35 perc
> **Változások:** `git diff step-07-tests step-08-publish` · [GitHub összevetés](https://github.com/training360-trainings/Angular-architect-library/compare/step-07-tests...step-08-publish)

## Cél

A library publikálható csomag lesz; helyi registrybe (Verdaccio) publikáljuk, és egy **külön** alkalmazás (`consumer-app`, Raktári átvétel) npm csomagként telepíti – más márkaszínnel.

## Mit mondj el

- `npm pack`: pontosan látszik, mi kerül a csomagba (fesm2022, types, styles, README, CHANGELOG).
- semver: 1.0 alatt a breaking change a **minor** verziót emeli. Verzióemelés: `cd projects/ds`, `npm version patch --no-git-tag-version`.
- A fogyasztó app a csomagot telepíti – nem lát forráskódot; ugyanaz a design system, másik márkaszín (`provideDs`).
- Céges registry: csak a `.npmrc` sora más (`@ceg:registry=…` + token).

## Fájlok

Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.

### módosítás: `ds-workspace/projects/ds/package.json`

```diff
@@ -4,4 +4,19 @@
   "description": "Gyártósori design system – NG-Zorro alapú Angular komponensek (képzési példa)",
   "license": "MIT",
+  "keywords": [
+    "angular",
+    "ng-zorro",
+    "design-system",
+    "signal-forms",
+    "manufacturing"
+  ],
+  "repository": {
+    "type": "git",
+    "url": "https://github.com/training360-trainings/Angular-architect-library.git",
+    "directory": "ds-workspace/projects/ds"
+  },
+  "publishConfig": {
+    "access": "public"
+  },
   "peerDependencies": {
     "@angular/common": "^22.3.0",
```

Teljes új tartalom (ezzel felülírható a fájl):

```json
{
  "name": "@cherryapp/ds",
  "version": "0.1.0",
  "description": "Gyártósori design system – NG-Zorro alapú Angular komponensek (képzési példa)",
  "license": "MIT",
  "keywords": [
    "angular",
    "ng-zorro",
    "design-system",
    "signal-forms",
    "manufacturing"
  ],
  "repository": {
    "type": "git",
    "url": "https://github.com/training360-trainings/Angular-architect-library.git",
    "directory": "ds-workspace/projects/ds"
  },
  "publishConfig": {
    "access": "public"
  },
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

### módosítás: `ds-workspace/package.json`

```diff
@@ -9,5 +9,9 @@
     "watch:ds": "ng build ds --watch --configuration development",
     "test": "ng test ds --watch=false && ng test portal --watch=false",
-    "test:watch": "ng test ds"
+    "test:watch": "ng test ds",
+    "pack:ds": "ng build ds && npm pack ./dist/ds --pack-destination ./dist",
+    "registry": "npx --yes verdaccio@6 --config ./verdaccio/config.yaml",
+    "publish:local": "ng build ds && npm publish ./dist/ds --registry http://localhost:4873",
+    "check-env": "node scripts/check-env.mjs"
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
    "test:watch": "ng test ds",
    "pack:ds": "ng build ds && npm pack ./dist/ds --pack-destination ./dist",
    "registry": "npx --yes verdaccio@6 --config ./verdaccio/config.yaml",
    "publish:local": "ng build ds && npm publish ./dist/ds --registry http://localhost:4873",
    "check-env": "node scripts/check-env.mjs"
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

### új: `ds-workspace/verdaccio/config.yaml`

```yaml
# Helyi npm registry a képzéshez (a céges registry helyett).
# Indítás: npm run registry   →   http://localhost:4873
storage: ./storage
auth:
  htpasswd:
    file: ./htpasswd
    max_users: 100
uplinks:
  npmjs:
    url: https://registry.npmjs.org/
packages:
  '@cherryapp/*':
    # A képzésen bárki publikálhat, bejelentkezés nélkül. Élesben NE így!
    access: $all
    publish: $anonymous $all
    unpublish: $anonymous $all
  '**':
    access: $all
    proxy: npmjs
server:
  keepAliveTimeout: 60
log: { type: stdout, format: pretty, level: warn }
```

### módosítás: `ds-workspace/.gitignore`

```diff
@@ -43,2 +43,6 @@ __screenshots__/
 .DS_Store
 Thumbs.db
+
+# Helyi Verdaccio registry adatai
+/verdaccio/storage
+/verdaccio/htpasswd
```

Teljes új tartalom (ezzel felülírható a fájl):

```
# See https://docs.github.com/get-started/getting-started-with-git/ignoring-files for more about ignoring files.

# Compiled output
/dist
/tmp
/out-tsc
/bazel-out

# Node
/node_modules
npm-debug.log
yarn-error.log

# IDEs and editors
.idea/
.project
.classpath
.c9/
*.launch
.settings/
*.sublime-workspace

# Visual Studio Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
!.vscode/mcp.json
.history/*

# Miscellaneous
/.angular/cache
.sass-cache/
/connect.lock
/coverage
/libpeerconnection.log
testem.log
/typings
__screenshots__/

# System files
.DS_Store
Thumbs.db

# Helyi Verdaccio registry adatai
/verdaccio/storage
/verdaccio/htpasswd
```

Nem kötelező, de a csomagba kerül: `projects/ds/CHANGELOG.md`, és hozzá az `angular.json` ds `assets` sora:

### módosítás: `ds-workspace/angular.json`

```diff
@@ -22,4 +22,9 @@
                 "input": "projects/ds/src/styles",
                 "output": "styles"
+              },
+              {
+                "glob": "CHANGELOG.md",
+                "input": "projects/ds",
+                "output": "."
               }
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
              },
              {
                "glob": "CHANGELOG.md",
                "input": "projects/ds",
                "output": "."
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

### ▶ futtasd: Csomag és helyi registry (ds-workspace)

```shell
npm run pack:ds                 # dist/cherryapp-ds-0.1.0.tgz – mi kerül a csomagba?

# KÜLÖN terminálban, hagyd futni:
npm run registry                # http://localhost:4873

# vissza az első terminálba:
npm adduser --registry http://localhost:4873    # egyszer; bármilyen név/jelszó/e-mail
npm run publish:local
```

### ▶ futtasd: Fogyasztó app létrehozása (a repó gyökerében)

```shell
cd ..
npx @angular/cli@22 new consumer-app --skip-git --style=css --routing=false --ssr=false --defaults
cd consumer-app
```

**consumer-app** – az `ng new` után ezeket kell létrehozni/átírni. Az `angular.json` `build.options` részében: NG-Zorro CSS + a csomag tokenjei a `styles`-ba, a sötét téma az `assets`-be, az initial budget 1.2MB / 2MB:

```json
"assets": [
  { "glob": "**/*", "input": "public" },
  { "glob": "ng-zorro-antd.dark.min.css", "input": "node_modules/ng-zorro-antd", "output": "themes" }
],
"styles": [
  "node_modules/ng-zorro-antd/ng-zorro-antd.variable.min.css",
  "node_modules/@cherryapp/ds/styles/tokens.css",
  "src/styles.css"
]
```

### új: `consumer-app/.npmrc.example`

```
# Másold .npmrc néven: a @cherryapp csomagok a helyi Verdaccióból jönnek
# (az npmjs-en nincsenek fent), minden más csomag a megszokott registryből.
@cherryapp:registry=http://localhost:4873/

# Céges registry minta (élesben a saját scope-otokkal):
# @cegnev:registry=https://registry.ceg.hu/repository/npm/
# //registry.ceg.hu/repository/npm/:_authToken=${NPM_TOKEN}
```

### teljes tartalom (felülírja a generáltat): `consumer-app/src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideDs } from '@cherryapp/ds/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Másik alkalmazás, másik márkaszín – ugyanaz a design system
    provideDs({ primaryColor: '#2e7d32' }),
  ],
};
```

### teljes tartalom (felülírja a generáltat): `consumer-app/src/app/app.ts`

```ts
import { Component, signal } from '@angular/core';
import { FormField, FormRoot, form, min, required } from '@angular/forms/signals';
import { DS_VERSION } from '@cherryapp/ds';
import { DsButton } from '@cherryapp/ds/button';
import { DsLotNumberInput, DsQuantityInput } from '@cherryapp/ds/form-controls';
import { DsFormField } from '@cherryapp/ds/form-field';
import { lotNumber } from '@cherryapp/ds/validators';
import { NzFormModule } from 'ng-zorro-antd/form';

interface Receipt {
  lotNumber: string;
  quantity: number | null;
}

/**
 * Raktári átvétel – külön alkalmazás, amely a @cherryapp/ds-t npm csomagként használja
 * (nem a forráskódból, mint a ds-workspace Gyártósor portálja).
 */
@Component({
  selector: 'app-root',
  imports: [
    FormField,
    FormRoot,
    DsButton,
    DsFormField,
    DsLotNumberInput,
    DsQuantityInput,
    NzFormModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly version = DS_VERSION;
  protected readonly received = signal<Receipt[]>([]);

  private readonly model = signal<Receipt>({ lotNumber: '', quantity: null });

  protected readonly receipt = form(
    this.model,
    (path) => {
      required(path.lotNumber);
      lotNumber(path.lotNumber);
      required(path.quantity);
      min(path.quantity, 1);
    },
    {
      submission: {
        action: async (field) => {
          this.received.update((list) => [field().value(), ...list]);
          this.model.set({ lotNumber: '', quantity: null });
          this.receipt().reset();
          return undefined;
        },
      },
    },
  );
}
```

### teljes tartalom (felülírja a generáltat): `consumer-app/src/app/app.html`

```html
<main class="page">
  <h1>Raktári átvétel</h1>
  <p class="muted">&#64;cherryapp/ds {{ version }} npm csomagból</p>

  <form nz-form nzLayout="vertical" [formRoot]="receipt">
    <ds-form-field label="Lot-szám" for="lotNumber" [field]="receipt.lotNumber">
      <ds-lot-number-input inputId="lotNumber" [formField]="receipt.lotNumber" />
    </ds-form-field>
    <ds-form-field label="Átvett mennyiség" for="quantity" [field]="receipt.quantity">
      <ds-quantity-input inputId="quantity" [formField]="receipt.quantity" />
    </ds-form-field>
    <ds-button type="submit">Átvétel</ds-button>
  </form>

  @if (received().length) {
    <h2>Átvett tételek</h2>
    <ul class="received">
      @for (item of received(); track $index) {
        <li>{{ item.lotNumber }} – {{ item.quantity }} db</li>
      }
    </ul>
  }
</main>
```

### teljes tartalom (felülírja a generáltat): `consumer-app/src/app/app.css`

```css
.page {
  max-width: 480px;
  margin: var(--ds-space-4) auto;
  padding: 0 var(--ds-space-3);
}

.muted {
  color: var(--ds-color-text-muted);
}

.received {
  padding-left: var(--ds-space-4);
}
```

### teljes tartalom (felülírja a generáltat): `consumer-app/src/app/app.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideDs } from '@cherryapp/ds/core';
import { App } from './app';

describe('App', () => {
  it('érvényes lot-számnál és mennyiségnél felveszi a tételt', async () => {
    TestBed.configureTestingModule({ providers: [provideDs()] });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    const type = (id: string, text: string) => {
      const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = text;
      input.dispatchEvent(new Event('input'));
    };
    type('lotNumber', '03261127014');
    type('quantity', '24');
    element.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
    await fixture.whenStable();

    expect(element.querySelector('.received')?.textContent).toContain('L03-261127-014 – 24 db');
  });
});
```

### ▶ futtasd: Telepítés és indítás (consumer-app)

```shell
Copy-Item .npmrc.example .npmrc   # PowerShell; macOS/Linux: cp .npmrc.example .npmrc
npm i @cherryapp/ds ng-zorro-antd@^22.2.1
npm start -- --port 4300
```

## Ellenőrzés

```shell
# ds-workspace: npm run pack:ds → dist/cherryapp-ds-0.1.0.tgz
# Verdaccio: http://localhost:4873 → ott a @cherryapp/ds 0.1.0
# consumer-app: http://localhost:4300 – zöld gomb; lot 03261127014 + 24 db → „L03-261127-014 – 24 db”
cd consumer-app
npm test   # 1 teszt zöld
```

## Ha elakad

- `ENEEDAUTH` → előbb `npm adduser --registry http://localhost:4873`.
- `Verdaccio requires at least Node.js v24` → a script a 6-os Verdacciót használja; ne írd át 7-esre Node 22-n.
- `EPUBLISHCONFLICT` → az adott verzió már fent van: `npm version patch --no-git-tag-version` a `projects/ds`-ben.
- A consumer-app a 4200-as porton ütközik a portállal → `npm start -- --port 4300`.

## Opcionális: CI (GitHub Actions), kb. 10 perc

- Nincs a `step-08-publish` tagben: a `review-2026` ágon van, a repó gyökerében (`.github/workflows/ds-ci.yml`). Ha kimarad, a library ugyanúgy teljes értékű.
- Minden pushnál ugyanazt futtatja, amit kézzel: `npm ci`, `npm run build`, `npm test`, `npm pack --dry-run`. Lintert nem használunk: a szigorú TypeScript (TS 6-ban a `strict` alapértelmezett) és az Angular sablonellenőrzése (`strictTemplates` + extended diagnostics, szintén alapból) a buildben fut.
- Publikálni nem publikál: a képzésen a Verdaccio a registry. Céges környezetben (GitLab, Azure DevOps, Nexus) ugyanez a négy parancs fut, és egy tagre induló lépés `npm publish`-sal, tokennel tölt fel a céges registrybe.

### új: `.github/workflows/ds-ci.yml`

```yaml
# CI a design system libraryhez (opcionális, 8. lépés)
#  - minden push / pull request: build (ds + portal), teszt, csomag-előnézet
# Publikálni nem publikál: a képzésen a helyi Verdaccio a registry.
name: ds-ci

on:
  push:
    branches: [main, review-2026]
    paths: ['ds-workspace/**', '.github/workflows/ds-ci.yml']
  pull_request:
    paths: ['ds-workspace/**', '.github/workflows/ds-ci.yml']

defaults:
  run:
    working-directory: ds-workspace

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version: 24
          cache: npm
          cache-dependency-path: ds-workspace/package-lock.json
      - run: npm ci
      - run: npm run build # ng build ds && ng build portal – a szigorú TS és sablonellenőrzés itt fut
      - run: npm test # Vitest, watch nélkül
      - run: npm pack ./dist/ds --dry-run # mi kerülne a csomagba
```

## Lemaradás esetén

```shell
git stash
git checkout step-08-publish
cd ds-workspace
npm install
```

