# Saját Angular design system – NG-Zorro, Signal Forms, npm csomag

Egynapos, online (Teams) képzés **Angular 22**-höz. A nap során egy valós felépítésű design system library-t (`@cherryapp/ds`) és egy azt használó üzemi alkalmazást (**Gyártósor portál**: Andon tábla, selejtrögzítés, műszakátadás) építünk fel lépésről lépésre, majd npm csomagként publikáljuk, és egy külön alkalmazásban (raktári átvétel) használjuk.

> A gyár, a sorok, a cikkszámok és a hibakódok kitaláltak; a példák csak a gyártási környezet szóhasználatát követik.

| | |
|---|---|
| **Szint** | kezdő és haladó Angular fejlesztők |
| **Időtartam** | 4 × 90 perc |
| **Verziók** | Angular 22.3, NG-Zorro 22.2, TypeScript 6.0, Vitest, Node.js 22.22.3+ vagy 24.15+ |
| **Csomag** | `@cherryapp/ds` – a képzésen helyi registrybe (Verdaccio) publikáljuk |

## Mit tanulunk?

- Angular CLI workspace library-vel és alkalmazással, **másodlagos belépési pontok** (`@cherryapp/ds/button`, `/form-controls` …) az Angular 22 library builderével
- Design system **NG-Zorróra** építve: mikor elég a **témázás**, és mikor kell **saját komponens** – Andon állapotszínek, sötét mód csarnoki kijelzőkre
- Egyéni űrlapelemek **Signal Formsszal** (`FormValueControl`) – és miért működnek Reactive Formsszal is
- Közös **validátorok** (cikkszám, gyártási rendelés, lot-szám, mezők közötti és feltételes szabályok) és **konfigurálható service-ek** (`InjectionToken`, `provideX()`, `httpResource`)
- **Unit tesztek** Vitesttel – kevés, de hasznos teszt
- **Publikálás**: semver, `npm pack`, helyi registry (Verdaccio), használat egy másik alkalmazásban

## Napirend

| Sáv | Idő | Téma | Lépés |
|-----|-----|------|-------|
| **1.** | 09:00–10:30 | Indulás, Angular 22 gyorstalpaló (signals, `input()`/`output()`/`model()`, zoneless, OnPush), 19 → 22 frissítési út. Library workspace, belépési pontok, build | [1](#1-workspace) · [2](#2-library-és-belépési-pontok) |
| | *10:30–10:40* | *szünet* | |
| **2.** | 10:40–12:10 | Design system NG-Zorrón: `provideDs()`, téma és design tokenek, sötét mód, `DsButton`, `DsFormField`, `DsStatusBadge` | [3](#3-design-system-ng-zorrón) |
| | *12:10–13:00* | *ebéd* | |
| **3.** | 13:00–14:30 | Saját űrlapelemek Signal Formsszal; közös validátorok | [4](#4-saját-űrlapelemek) · [5](#5-közös-validátorok) |
| | *14:30–14:40* | *szünet* | |
| **4.** | 14:40–16:10 | Konfigurálható service (Andon tábla), tesztelés, publikálás, fogyasztó alkalmazás, zárás | [6](#6-konfigurálható-service) · [7](#7-tesztek) · [8](#8-publikálás) |

## A repó felépítése

```
.
├── ds-workspace/            Angular CLI workspace – itt dolgozunk a nap nagy részében
│   ├── projects/ds/         @cherryapp/ds library            → projects/ds/README.md
│   ├── projects/portal/     Gyártósor portál demó alkalmazás → projects/portal/README.md
│   ├── verdaccio/           helyi npm registry beállítás
│   └── scripts/check-env.mjs
├── consumer-app/            Raktári átvétel – külön alkalmazás, a csomagot npm-ről telepíti → consumer-app/README.md
├── kepzes-2026/             előkészítés: terv, review, előadói segéd terve
└── v17/                     a korábbi (Angular 17 + Nx) anyag archívuma, ld. a v17 taget
```

> A `ds-workspace` és a `consumer-app` élesben két külön repó lenne. A képzésen egy repóban vannak, hogy egyszerre lehessen klónozni.

## Telepítés (a képzés előtt)

A parancsok **Windows PowerShell**-ben (vagy Windows Terminalban) és macOS/Linux terminálban is ugyanígy működnek; ahol eltérnek, mindkét változat szerepel.

1. **Node.js 24 LTS** (legalább 22.22.3 vagy 24.15 kell)
   - Windows: a [nodejs.org](https://nodejs.org/) LTS telepítője, vagy PowerShell-ben: `winget install OpenJS.NodeJS.LTS`
   - macOS (nvm): `nvm install 24`, majd `nvm alias default 24`
   - Ellenőrzés új terminálban: `node -v` → `v24.…`
2. **Git** ([git-scm.com](https://git-scm.com/), Windowson a *Git for Windows*) és **VS Code** (ajánlott bővítmény: *Angular Language Service*)
3. Klónozás, ellenőrzés, függőségek:
   ```shell
   git clone https://github.com/training360-trainings/Angular-architect-library.git
   cd Angular-architect-library
   git checkout review-2026
   cd ds-workspace
   npm run check-env
   npm install
   npm start
   ```
   A `check-env` az `npm install` előtt is lefut, és megmondja, ha a Node túl régi. Az `npm start` után: http://localhost:4200
4. Céges registry mögött: ha az `npm install` vagy a `check-env` valamelyik sora hibát jelez, a céges registry nem engedi át a nyilvános csomagokat (Angular, NG-Zorro) – ezt a képzés előtt kell rendezni.

## Lépések

Minden lépésnek saját git tagje van, és saját részletes leírása a [`lepesek/`](lepesek/README.md) mappában (parancsok, a begépelendő kód, ellenőrzés). Ha valaki lemarad, a következő lépés elejéről folytathatja:

```shell
git stash            # a saját félkész munka félretétele (ha kell)
git checkout step-05-validators
cd ds-workspace
npm install
```

| Tag | Mit ad hozzá |
|-----|--------------|
| [`step-01-workspace`](lepesek/01-workspace.md) | CLI workspace, `ds` library váz, Gyártósor portál NG-Zorro layouttal |
| [`step-02-library`](lepesek/02-library.md) | `@cherryapp/ds` csomag, belépési pontok, `DsButton` |
| [`step-03-design-system`](lepesek/03-design-system.md) | `provideDs()`, téma, design tokenek, sötét mód, `DsFormField`, `DsStatusBadge`, Beállítások oldal |
| [`step-04-form-controls`](lepesek/04-form-controls.md) | `DsLotNumberInput`, `DsQuantityInput`, `DsShiftPicker`; Selejtrögzítés, Műszakátadás |
| [`step-05-validators`](lepesek/05-validators.md) | `@cherryapp/ds/validators`: tiszta TS + Signal Forms + Reactive Forms; mezők közötti és feltételes szabályok |
| [`step-06-service`](lepesek/06-service.md) | `@cherryapp/ds/lines`: `LineDirectory`, `httpResource`, Andon tábla |
| [`step-07-tests`](lepesek/07-tests.md) | Vitest unit tesztek |
| [`step-08-publish`](lepesek/08-publish.md) | publikálás (Verdaccio), `consumer-app` (Raktári átvétel); opcionálisan CI (`.github/workflows/ds-ci.yml`) |
| [`step-09-scrap-list`](lepesek/09-scrap-list.md) | opcionális: a mai selejtrögzítések listája összesítéssel |

### 1. Workspace

```shell
npx @angular/cli@22 new ds-workspace --no-create-application
cd ds-workspace
npx ng g library ds --prefix=ds
npx ng g application portal --style=css --routing --ssr=false
npm i ng-zorro-antd@^22.2.1
```

- `--no-create-application`: üres workspace, a library és az app egyenrangú projekt a `projects/` alatt.
- Az NG-Zorro CSS-t az `angular.json` `styles` tömbje tölti be. A `variable` változat CSS változókat használ, ezért a márkaszín futás közben is cserélhető.
- A teljes NG-Zorro CSS kb. 570 kB (tömörítve kb. 52 kB), ezért a `portal` initial budgetje 1,2 MB.

### 2. Library és belépési pontok

- Angular 22-ben a library builder (`@angular/build:library`) a **`package.json` `exports` mezőjéből** olvassa a belépési pontokat, `ng-package.json` már nem kell:
  ```json
  "exports": {
    ".": "./src/public-api.ts",
    "./button": "./src/button/public-api.ts"
  }
  ```
- Egy belépési pont = egy `public-api.ts`. Ami nincs exportálva, az belső marad.
- **Fejlesztéskor** a `tsconfig.json` `paths` a forráskódra mutat, így nem kell külön buildelni a library-t:
  ```json
  "@cherryapp/ds": ["./projects/ds/src/public-api.ts"],
  "@cherryapp/ds/*": ["./projects/ds/src/*/public-api.ts"]
  ```
  A CLI alapból a `dist/ds`-re mutatna; az is működik, de akkor `npm run watch:ds` kell a háttérben.
- A belépési pontok egymást is a csomagnéven importálják (`import { DS_CONFIG } from '@cherryapp/ds/core'`), relatív útvonallal soha.
- `peerDependencies`: amit a library használ, de az alkalmazásnak kell biztosítania (Angular, NG-Zorro). Ezekből egy alkalmazásban csak egy példány lehet.

### 3. Design system NG-Zorrón

| Mikor elég a **témázás**? | Mikor kell **saját komponens**? |
|---|---|
| Csak a színek, méretek, nyelv változnak | Korlátozni akarjuk a lehetőségeket (pl. csak 4 gombváltozat) |
| Minden NG-Zorro komponens maradhat | Több NG-Zorro elemet egységbe zárunk (címke + mező + hiba) |
| `provideDs({ primaryColor })`, design tokenek | `DsButton`, `DsFormField` |
| | Nincs megfelelő NG-Zorro elem: `DsStatusBadge` (Andon színek) |

- `provideDs()` egy helyen állítja be az NG-Zorrót (téma, magyar nyelv, ikonok) és a saját beállításainkat (`DS_CONFIG`).
- A design tokenek (`styles/tokens.css`) CSS változók: `--ds-space-3`, `--ds-color-text` … A sötét mód a `<html data-theme="dark">` attribútumra vált.
- `DsTheme`: futás közbeni márkaszín- és világos/sötét váltás (Beállítások oldal). A sötét mód a csarnoki kijelzőkön és tableteken a valódi érv.
- Az Andon állapotszínek (`--ds-status-running|stopped|fault|maintenance`) is tokenek, sötét módban világosabb árnyalattal.

### 4. Saját űrlapelemek

Signal Forms egyéni vezérlőhöz elég a `FormValueControl` szerződés:

```ts
export class DsLotNumberInput implements FormValueControl<string> {
  readonly value = model('');          // kötelező
  readonly disabled = input(false);    // opcionális: a [formField] köti be
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();     // blur-kor jelezzük
}
```

- Nincs `NG_VALUE_ACCESSOR`, `forwardRef`, `writeValue`, `registerOnChange`.
- A `DsShiftPicker` egy régi típusú (CVA-s) NG-Zorro komponenst (`nz-segmented`) csomagol be: belül `ngModel`, kívül `FormValueControl`.
- A `[formField]` a CVA-s komponensekkel is működik (`nz-select`, `nz-checkbox`, `nz-radio-group`).
- ⚠ Ha a mezőn `[formField]` van, a `maxlength`, `required` stb. attribútumot nem szabad a template-be írni (NG8022), a sémából jön (`maxLength(path.comment, 500)`).
- **Reactive Formsban is működnek**, külön kód nélkül: `<ds-lot-number-input [formControl]="ctrl" />` (ld. a teszt). Így a 19-ről frissített, Reactive Formst használó alkalmazásokban is bevezethetők.
- A teljes Reactive Forms változat (űrlapok + CVA-s vezérlők): `reactive-forms` ág (tervezett).

### 5. Közös validátorok

Három réteg, hogy ugyanaz a szabály mindenhol működjön:

| Réteg | Fájl | Használat |
|---|---|---|
| tiszta TS | `production-validators.ts` | `isValidLotNumber('L03-261127-014')` – backend, teszt, bárhol |
| Signal Forms | `signal-forms.ts` | `lotNumber(path.lotNumber)` a `form()` sémájában |
| Reactive Forms | `reactive-forms.ts` | `new FormControl('', DsValidators.lotNumber())` |

Szabálytípusok a példában:

| Típus | Hol | Kód |
|---|---|---|
| formátum | Selejtrögzítés | `partNumber(path.partNumber)`, `workOrder(...)`, `lotNumber(...)` |
| mezők közötti | Selejtrögzítés | `lotMatchesLine(path.lotNumber, path.line)` – a lot sorkódja = a kiválasztott sor |
| mezők közötti, helyben | Műszakátadás | `validate(path.scrap, ({ value, valueOf }) => …)` – selejt ≤ legyártott |
| feltételes | mindkettő | `required(path.comment, { when: ({ valueOf }) => valueOf(path.defectCode) === 'OTHER' })` |

A hibaüzenetet a `DsFormField` a hiba `kind` mezője alapján a `DS_CONFIG.errorMessages`-ből veszi (a `{expected}` helyére a hiba azonos nevű mezője kerül), az alkalmazás felülírhatja: `provideDs({ errorMessages: { lotNumber: '…' } })`.

### 6. Konfigurálható service

- `LINES_CONFIG` `InjectionToken` alapértékkel + `provideLineDirectory({ url, refreshMs })` → minden alkalmazás a saját végpontját adja meg.
- `LineDirectory` `httpResource`-szal tölti a sorok állapotát; az eredmény signal. Ugyanazt a listát használja az Andon tábla és a Selejtrögzítés sorválasztója.
- `autoRefresh()`: időzített frissítés, amely a hívó komponens `DestroyRef`-jével áll le – a csarnoki kijelzőn magától frissül.
- Élesben az ilyen service jellemzően külön csomagba kerül (`@ceg/production`), nem a design systembe.

### 7. Tesztek

```shell
npm test             # ds + portal, egyszer lefut
npm run test:watch   # ds, figyelő módban
```

| Teszt | Mit mutat |
|---|---|
| `validators/production-validators.spec.ts` | tiszta függvény: TestBed nélkül, `it.each` (pl. nem létező nap a lot-számban) |
| `form-controls/lot-number-input.spec.ts` | egyéni vezérlő tesztelése host komponenssel – Signal Forms és Reactive Forms |
| `button/button.spec.ts` | inputok `setInput()`-tal, output figyelése `vi.fn()`-nel |
| `portal/.../scrap.spec.ts` | oldal teszt: hibaüzenetek, mezők közötti szabály, `httpResource` kiszolgálása `HttpTestingController`-rel |

Az NG-Zorro ikonokhoz tesztben `provideNzIconsTesting()` kell.

### 8. Publikálás

```shell
cd ds-workspace
npm run pack:ds              # dist/cherryapp-ds-0.1.0.tgz – megnézhető, mi kerül a csomagba
npm run registry             # helyi registry: http://localhost:4873 (külön terminálban)
npm adduser --registry http://localhost:4873   # egyszer, bármilyen név/jelszó
npm run publish:local
```

Utána a [`consumer-app`](consumer-app/README.md) ebből telepít. Az npmjs-re nem publikálunk; élesben a céges registry veszi át a Verdaccio szerepét (csak a `.npmrc` más).

Verziózás ([semver](https://semver.org/lang/hu/)) – a `patch` helyett `minor` vagy `major` is lehet:

```shell
cd projects/ds
npm version patch --no-git-tag-version
cd ../..
```

1.0 alatt a breaking change a **minor** verziót emeli.

## Gyakori hibák

| Hiba | Megoldás |
|---|---|
| `Node.js version v22.19.0 detected. The Angular CLI requires a minimum Node.js version of v22.22.3 …` | Node 24 LTS telepítése (ld. Telepítés), utána a `node_modules` törlése és `npm install` |
| Windows: `npm.ps1 cannot be loaded because running scripts is disabled` | PowerShell-ben egyszer: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| A `node_modules` törlése | Windows PowerShell: `Remove-Item -Recurse -Force node_modules` · macOS/Linux: `rm -rf node_modules` |
| `NG8022: Setting the 'maxlength' attribute is not allowed …` | a korlátot a sémában add meg (`maxLength(...)`) |
| `the icon xyz does not exist or is not registered` | ikon hozzáadása: `provideDs({ icons: [...] })`, tesztben `provideNzIconsTesting()` |
| Teszt időtúllépés `httpResource` miatt | a kérést `whenStable()` előtt szolgáld ki (`TestBed.tick()` → `expectOne().flush()`) |
| `Verdaccio requires at least Node.js v24` | a 7-es Verdaccio Node 24-et kér; a script ezért a 6-ost használja |
| `ENEEDAUTH` a helyi publikálásnál | `npm adduser --registry http://localhost:4873` |
| `bundle initial exceeded maximum budget` | a teljes NG-Zorro CSS nagy; a budget a `angular.json`-ban van |

## Előadói anyagok

- [kepzes-2026/terv-v22.md](kepzes-2026/terv-v22.md) – a képzés terve, döntések
- [kepzes-2026/assistant-lecturer-terv.md](kepzes-2026/assistant-lecturer-terv.md) – előadói AI segéd terve
- [kepzes-2026/review-v17.md](kepzes-2026/review-v17.md) – a régi anyag review-ja
