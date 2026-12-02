# 1. lépés – Workspace, library váz, Gyártósor portál

> **Tag:** `step-01-workspace` · **Idő:** 1. sáv (09:00–10:30), kb. 25 perc

## Cél

Üres Angular CLI workspace, benne egy library (`ds`) és egy alkalmazás (`portal`). Az app NG-Zorro elrendezést kap (fejléc, menü, tartalom), egyelőre egy Kezdőlappal.

## Mit mondj el

- `--no-create-application`: a library és az app egyenrangú projekt a `projects/` alatt.
- Angular 22-ben a library builder `@angular/build:library`, nincs `ng-package.json` (a 2. lépésben látszik).
- A tesztfuttató alapból Vitest (`ng test`).

## Parancsok (a fájlok előtt)

```shell
# a repó gyökerében (ahol a ds-workspace mappa lesz)
npx @angular/cli@22 new ds-workspace --no-create-application --skip-git --defaults
cd ds-workspace
npx ng g library ds --prefix=ds
npx ng g application portal --style=css --routing --ssr=false --defaults
npm i ng-zorro-antd@^22.2.1
```

## Fájlok

Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.

A `ng g library` által generált `projects/ds/src/lib/ds.spec.ts` törölhető (a 7. lépésben írunk teszteket).

### törlés: `ds-workspace/projects/ds/src/lib/ds.spec.ts`

`angular.json` → `projects.portal.architect.build`: a `styles` tömb elejére az NG-Zorro CSS, a `production` `initial` budget 1.2MB / 2MB (a teljes NG-Zorro CSS kb. 570 kB). Csak ezt a két részt kell átírni:

```json
"styles": [
  "node_modules/ng-zorro-antd/ng-zorro-antd.variable.min.css",
  "projects/portal/src/styles.css"
],
…
"budgets": [
  { "type": "initial", "maximumWarning": "1.2MB", "maximumError": "2MB" },
  { "type": "anyComponentStyle", "maximumWarning": "4kB", "maximumError": "8kB" }
]
```

`projects/portal/src/index.html`: `lang="hu"`, `<title>Gyártósor portál</title>`.

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/app.config.ts`

```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { HomeOutline } from '@ant-design/icons-angular/icons';
import { provideNzI18n, hu_HU } from 'ng-zorro-antd/i18n';
import { provideNzIcons } from 'ng-zorro-antd/icon';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    // NG-Zorro: magyar nyelvű komponensszövegek (dátumválasztó, lapozó stb.)
    provideNzI18n(hu_HU),
    // Csak a használt ikonokat regisztráljuk, így azok kerülnek a bundle-be
    provideNzIcons([HomeOutline]),
  ],
};
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/app.routes.ts`

```ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Kezdőlap – Gyártósor portál',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  { path: '**', redirectTo: '' },
];
```

### új: `ds-workspace/projects/portal/src/app/pages/home/home.ts`

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: `
    <h1>Gyártósor portál</h1>
    <p>
      Egy kitalált gyár üzemi alkalmazása: sorok állapota, selejtrögzítés, műszakátadás. A
      <code>&#64;cherryapp/ds</code> design system library-t használja, a menüpontok a tanfolyam
      lépéseivel együtt bővülnek.
    </p>
  `,
})
export class Home {}
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/app.ts`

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
  protected readonly menu: MenuItem[] = [{ path: '/', label: 'Kezdőlap', icon: 'home' }];
}
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/app.html`

```html
<nz-layout class="layout">
  <nz-header class="header">
    <a routerLink="/" class="brand">Gyártósor portál</a>
    <ul nz-menu nzMode="horizontal" nzTheme="dark" class="menu">
      @for (item of menu; track item.path) {
        <li
          nz-menu-item
          routerLinkActive="ant-menu-item-selected"
          [routerLinkActiveOptions]="{ exact: true }"
        >
          <a [routerLink]="item.path"><nz-icon [nzType]="item.icon" /> {{ item.label }}</a>
        </li>
      }
    </ul>
  </nz-header>
  <nz-content class="content">
    <router-outlet />
  </nz-content>
  <nz-footer class="footer">&#64;cherryapp/ds – Angular 22 képzés</nz-footer>
</nz-layout>
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/app.css`

```css
.layout {
  min-height: 100vh;
}

.header {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.brand {
  color: #fff;
  font-size: 1.25rem;
  font-weight: 600;
  white-space: nowrap;
}

.menu {
  flex: 1;
  min-width: 0;
}

.content {
  padding: 2rem;
  max-width: 960px;
  width: 100%;
  margin: 0 auto;
}

.footer {
  text-align: center;
}
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/styles.css`

```css
/* Globális stílusok. Az NG-Zorro CSS-t az angular.json "styles" tömbje tölti be. */
body {
  margin: 0;
}
```

### teljes tartalom (felülírja a generáltat): `ds-workspace/projects/portal/src/app/app.spec.ts`

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNzIconsTesting } from 'ng-zorro-antd/icon/testing';
import { App } from './app';

describe('App', () => {
  it('megjeleníti a portál nevét', async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideNzIconsTesting()],
    }).compileComponents();

    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand')?.textContent).toContain('Gyártósor portál');
  });
});
```

## Ellenőrzés

```shell
npx ng serve portal        # http://localhost:4200 – kék fejléc, „Gyártósor portál”, Kezdőlap
npx ng test portal --watch=false   # 1 teszt zöld
```

## Ha elakad

- `Node.js version … detected` → Node 24 LTS kell (ld. fő README, Telepítés).
- Teszt: `the icon home-o does not exist` → tesztben `provideNzIconsTesting()` kell (benne van az `app.spec.ts`-ben).

## Lemaradás esetén

```shell
git stash
git checkout step-01-workspace
cd ds-workspace
npm install
```

