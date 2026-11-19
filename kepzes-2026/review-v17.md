# Tananyag-review – Angular 17.3 / Nx 19.0.4 (jelenlegi verzió)

Átnézve: `README.md`, `READMEv17.md`, `library-app/` (Nx workspace + `ngc-form-controls` lib), `library-test/` (fogyasztó app).
Verziófrissítés még nincs benne. Megjegyzés: az Angular 17 LTS támogatása 2025 májusában lejárt.

---

## 1. Hibák – README

| # | Hely | Probléma | Javítás |
|---|------|----------|---------|
| R1 | Testing | `npx nx run icell-form-controls:test` – **rossz projektnév, egy korábbi ügyfél neve maradt benne** | `npx nx run ngc-form-controls:test` |
| R2 | Create a monorepo | `create-nx-workspace@latest` ma a legfrissebb Nx + Angular verziót telepíti, nem a 17/19-et, ezért a README többi része nem fog egyezni | `npx create-nx-workspace@19.0.4 ...` (vagy frissítés után az aktuális verzió rögzítése) |
| R3 | Create a new Library | A parancsból hiányzik a `--prefix=ngc`, a README viszont `<lib-ngc-form-controls>`-t ír, a kódban pedig `ngc-form-controls` a selector | `--prefix=ngc`, és a példában `<ngc-form-controls>` legyen |
| R4 | Import path vs. csomagnév | Fejlesztéskor `@cherryapp/form-controls`, publikálva `ngc-form-controls` (a lib `package.json` `name` mezőjét kézzel átírták). Két különböző import ugyanarra a kódra, ez a legzavaróbb pont | Egy név legyen: `name` = `importPath` = `@cherryapp/form-controls` (scoped csomag) |
| R5 | Adding dependencies | „Import Bootstrap into the CSS:” után **nincs tartalom** | Pótolni (lásd S1: hova és hogyan kell importálni) |
| R6 | Adding dependencies | Az `npm i -D` után a „devDependencies-be is add hozzá” lépés felesleges, a parancs már megcsinálta | Törölni vagy elmagyarázni |
| R7 | Developing a new component | `cd .\ngc-form-controls` Windows-útvonal, és az `nx g` nem igényel `cd`-t. A „Choose the right path” túl homályos | `npx nx g @nx/angular:component rating --directory=ngc-form-controls/src/lib/rating --export` |
| R8 | Developing a new component | **Kimarad, hogy az új komponenst exportálni kell az `src/index.ts`-ből**, különben nem importálható | Külön lépésként leírni, és megmagyarázni a public API-t |
| R9 | Build | A `--prod` nem létező kapcsoló (Angular 12 óta kivezetve), az alapértelmezett konfiguráció amúgy is a production | `npx nx build ngc-form-controls` vagy `--configuration=production` |
| R10 | Build | „Ha az appot buildeljük, a lib is buildelődik”: ez félrevezető. Az app a `tsconfig.base.json` paths miatt a **forráskódból** fordít, nem a `dist`-ből | Elmagyarázni a buildable lib és a paths mapping viszonyát |
| R11 | Publish | Az `npm login` és az `npm adduser` ugyanazt csinálja. Hiányzik a verzióemelés, így a második publish hibára fut | `npm version patch` vagy `nx release` |
| R12 | Using in production | Kimarad, hogy **a fogyasztó appnak kell az assets glob az `angular.json`-ban** (enélkül nem látszanak a zászlók), és a Bootstrap stílus is | A `library-test/angular.json` assets/styles blokkját bemásolni |
| R13 | Using in production | A példa `formControlName`-et használ, de nem írja le, hogy kell hozzá `ReactiveFormsModule` és `[formGroup]` | Teljes mini példa |
| R14 | Általános | `README.md` és `READMEv17.md` 95%-ban azonos, csak elírásokban térnek el | Egy README, a verzió a fejlécben szerepeljen |

## 2. Hibák – library (`ngc-form-controls`)

| # | Fájl | Probléma | Javítás |
|---|------|----------|---------|
| L1 | `country-selector.component.ts` | Ha form control nélkül használják (pont így van az `apps/library-app/.../app.component.html`-ben), kattintáskor `TypeError: this.onTouched is not a function` | `private onTouched: () => void = () => {};` (ugyanígy az `onChanged`-re) |
| L2 | `country-selector.component.ts` | `writeValue` alapértéke `'IN'`, ami nincs a listában (India?) | `null` / `''`, vagy az első elem |
| L3 | `country-selector.component.ts` | `Function` típus + `eslint-disable` | `(value: string) => void`, a disable sor törölhető |
| L4 | `ngc-form-controls/package.json` | Az `@angular/forms` hiányzik a peerDependencies közül, pedig a CountrySelector importálja | Hozzáadni |
| L5 | `country-selector.component.html` | Tailwind osztályok (`flex-col`, `-top-2`, `text-gray-700`…) Tailwind nélkül, ezek halott kódok | Törölni, a SCSS úgyis megcsinálja |
| L6 | `country-selector.component.html` | `country?.name`: felesleges `?.`; `track $index` | `country.name`; `track country.code` |
| L7 | `country-selector` a11y | Gombsor kiválasztás jelzése nélkül; a kijelölt elem `tabindex=-1`, így billentyűzettel kihagyható | `role="radiogroup"` / `role="radio"` + `aria-checked` (jó tanítási pont) |
| L8 | `*.component.css` | `@import url("node_modules/bootstrap/...")` **komponensenként**: minden komponens beégeti a teljes Bootstrapet (~200 KB). Az `anyComponentStyle` budgetet 500 KB-ra emelték, hogy ez ne derüljön ki. Publikált lib esetén az útvonal fel sem oldódik | Lib-ben ne importáljunk globális CSS-t. A fogyasztó tegye be az `angular.json` styles-ba, a lib pedig CSS változókkal legyen témázható |
| L9 | `rating.component.*` | Üres („rating works!”), a README szerint itt kellene fejleszteni | Megírni CVA-ként, ez lehet a fő gyakorlat (lásd 4.) |
| L10 | `NgcFormControlsComponent` | A neve „form-controls”, de valójában egy Save gomb | Átnevezni (`ngc-save-button`) vagy törölni |
| L11 | font-awesome 4.7 | 2016-os csomag, és a fogyasztó app nem is tölti be, ezért az ikon nem látszik | Inline SVG vagy `@fortawesome/angular-fontawesome` |

## 3. Hibák – appok

| # | Fájl | Probléma |
|---|------|----------|
| A1 | `library-app/apps/library-app/src/app/app.component.spec.ts` | `h1` „Welcome library-app”-ot vár, de a template-ből kikerült az nx-welcome, ezért **a teszt bukik** |
| A2 | `library-app-e2e/src/example.spec.ts` | Ugyanaz: `h1` „Welcome”, **az E2E bukik** |
| A3 | `library-app/.../app.component.ts` | `NxWelcomeComponent` importálva, de nincs használva (`nx-welcome.component.ts` törölhető) |
| A4 | `library-test/src/app/app.component.spec.ts` | „Hello, library-test” `h1`-et vár, **bukik** |
| A5 | `library-test` `user.component.spec.ts`, `user-editor.component.spec.ts` | Nincs `provideHttpClient()` / `provideHttpClientTesting()` / router, ezért **bukik** |
| A6 | `user-editor.component.html` | `type="string"` érvénytelen (`text`/`email` kell); a Country label `for="name"` |
| A7 | `user.service.ts` + editor | A `selected$` megőrzi az előző usert, ezért szerkesztés után az **„Add” gomb az előző user adataival tölti ki az űrlapot** |
| A8 | `user-editor.component.ts` | `input<number>` route paramot kap, ami valójában string | `input(0, { transform: numberAttribute })` |
| A9 | `user-editor.component.ts` | `save()` után azonnal `location.back()`, nem várja meg a választ, és nincs hibakezelés |
| A10 | `user.component.ts` | `onRemove` ki van kommentezve, ezért **a Delete gomb nem csinál semmit**; a service-ben nincs delete |
| A11 | `user-editor` | Nincs validáció (required, email), és a `form.value as User` típuskényszerítés | Validátorok, `NonNullableFormBuilder` |
| A12 | apró dolgok | `NgForOf` (nav), `CountrySelectorComponent` (app), `CommonModule` + `AsyncPipe` (user) feleslegesen importálva; `track $index` helyett `track user.id`; a `library-test` `package.json`-ból hiányzik a `bootstrap` (csak azért működik, mert az npm 7+ telepíti a peer függőséget) |

## 4. Knowledge gap-ek (ahol az anyag átugrik valamit)

1. **Miért monorepo, és miért Nx?** Csak linkek vannak. Hiányzik az összevetés: Angular CLI `ng g library` vs. Nx vs. külön repók; mikor éri meg melyik.
2. **buildable vs. publishable vs. „sima” lib.** A kapcsolók fel vannak sorolva, de nincs leírva, mi a különbség köztük, és mikor kell melyik.
3. **tsconfig paths mapping.** Hogyan oldódik fel fejlesztéskor a `@cherryapp/form-controls` a forráskódra, és élesben az npm csomagra. (Ez az R4 és R10 oka.)
4. **ControlValueAccessor.** Ez a lib lényege, mégsem szerepel a README-ben: nincs leírva, mire jó a `NG_VALUE_ACCESSOR`, a `writeValue`, a `registerOnChange` / `registerOnTouched` és a `setDisabledState`, és miért kell `multi: true` meg `useExisting`.
5. **Public API (`index.ts`).** Mi kerüljön bele, mi maradjon belső; secondary entry pointok (`@cherryapp/form-controls/rating`) tree-shakinghez.
6. **dependencies vs. peerDependencies vs. devDependencies.** Szabályként szerepel, de az ok (egyetlen Angular-példány, verzióütközés) nincs elmagyarázva.
7. **Stílus és theming a library-ben.** View encapsulation, CSS változók, `:host`, és miért nem szabad Bootstrapet becsomagolni.
8. **Assetek terjesztése.** Miért kell a fogyasztónak is beállítani, és mi a kevesebb súrlódással járó alternatíva (inline SVG / data URL / `ng add` schematic).
9. **Lokális tesztelés publikálás előtt.** `npm pack`, Verdaccio, `nx release --dry-run`. Most egyből publikus npm-re megy.
10. **Verziózás.** Semver, changelog, `nx release`.
11. **Architektúra, ahogy a cím ígéri („architect”).** Nincs szó lib-típusokról (feature / ui / data-access / util), tagekről és `enforce-module-boundaries`-ről (a szabály be van állítva, de `*` → `*`, így nem csinál semmit), sem `nx graph`-ról és `nx affected`-ről.
12. **Komponens tesztelése.** Csak „should create” tesztek vannak; CVA-teszt (writeValue → UI, kattintás → onChange) nincs.

## 5. Életszerűbb / hasznosabb példák

A zászlóválasztó és a „Save gomb” elég mesterkélt. Javaslatok magyar céges környezetre:

- **UI lib (`libs/ui-forms`)**, mind CVA-ként:
  - **Rating** (1–5 csillag): ezzel lehet kiváltani az üres komponenst, egyszerű CVA-bevezetés
  - **Pénzösszeg-input** (`12 345 Ft`, formázás gépelés közben, a modellben szám marad)
  - **Adószám / IBAN / irányítószám input** saját validátorral
  - **Dátumtartomány-választó** (két mező, egy form control-érték)
  - A country selector maradhat, de `@for` + radiogroup a11y mintával
- **util lib (`libs/util-validators`, `libs/util-pipes`)**: tiszta TS, nincs UI, így jól mutatja a nem-buildable lib esetét; jól tesztelhető
- **data-access lib (`libs/data-access-user`)**: a `library-test` `UserService`-e ide költözzön, `HttpInterceptor` (auth token, hibakezelés), `InjectionToken` az API URL-hez (`provideUserApi({ baseUrl })`). Ez a „konfigurálható library” mintája.
- **Két app egy workspace-ben** (pl. `admin` és `portal`), mindkettő ugyanazt a libet használja; `nx affected` demó: csak az érintett projektek buildelődnek/tesztelődnek
- **Privát registry**: Verdaccio lokálisan Dockerben, mert céges környezetben ritkán publikálnak nyilvános npm-re

## 6. Javasolt sorrend a javításhoz

1. R1, R3, R4, R8, R9, R12 – README-javítások (a résztvevők ezeken akadnak el)
2. L1, L4, L8 – lib-hibák
3. A1, A2, A4, A5 – zöld tesztek a nap elejére
4. A7, A10 – a demo app látható hibái
5. Rating CVA + CVA-magyarázat a README-be (4/4. pont)
6. A többi knowledge gap és az új példák – a résztvevői válaszok alapján

---

## 7. Javítások állapota (`review-2026` branch)

Javítva: R1–R13, L1–L9, A1–A12. Plusz a README-be került egy CVA-magyarázat, egy rész a tsconfig paths-ról, a peer dependency-kről és a stílusokról, valamint az `npm pack` és a privát registry.

| Ellenőrzés | Eredmény |
|------------|----------|
| `nx test ngc-form-controls` | 11/11 zöld (új CVA-tesztek: country selector, rating) |
| `nx test library-app` | 3/3 zöld |
| `nx lint` (mind a 3 projekt) | zöld |
| `nx build ngc-form-controls`, `nx build library-app` | OK (warning: initial bundle 512 kB > 500 kB, a globális Bootstrap + Font Awesome miatt) |
| `library-test`: `ng build`, spec-ek típusellenőrzése | OK |
| `library-test` Karma, `library-app-e2e` Playwright | **Nem futtattam**, mert a környezetben nem volt böngésző. A gépeden kell lefuttatni: `npm test`, illetve `npx nx e2e library-app-e2e` |

Döntések:
- **Import path = csomagnév = `ngc-form-controls`** (R4). Azért nem `@cherryapp/form-controls`, mert a `library-test` a már publikált `ngc-form-controls` npm csomagot használja, így nem kell újrapublikálni.
- A `library-test` továbbra is a publikált **0.0.2**-es csomagot használja. A library-javítások (L1, L4, Rating) csak egy új publish után érhetők el benne.

Második kör (döntés: L10 → B, L11 → C, R14 → A):
- **L10:** `NgcFormControlsComponent` → `SaveButtonComponent` (`<ngc-save-button>`), `label` / `icon` / `variant` / `type` / `disabled` inputokkal és `save` outputtal. Ez breaking change, ezért a csomagverzió **0.0.2 → 0.1.0** lett. A semver-szabály bekerült a README-be.
- **L11:** a `font-awesome` 4.7 helyett `@fortawesome/angular-fontawesome` **0.14.x** (ez az Angular 17-es ág), mellette `fontawesome-svg-core` 6.x (mindkettő peer) és `free-solid-svg-icons` 6.x (dependency, `allowedNonPeerDependencies`). A 7-es Font Awesome csomag a 0.14-gyel nem kompatibilis. Angular-frissítéskor az `angular-fontawesome`-ot is emelni kell (0.15 → v18, …).
  - Méret: induló csomag 512 → 550 kB raw, 97 → 110 kB átvitt. Viszont már nem töltődik be a ~77 kB-os FA4 ikonfont, és a globális FA CSS (30 kB) is kikerült. Az 500 kB-os budget-figyelmeztetés megmaradt, a budgetet szándékosan nem emeltem.
- **R14:** a `READMEv17.md` törölve. A 17-es állapotot a **`v17` git tag** jelöli (lokális, nincs pusholva).
- `nx test`: 14 (lib) + 4 (app) zöld; lint és build OK. Az E2E-be került egy új teszt a Save gombra, de ezt sem futtattam (nincs böngésző).
