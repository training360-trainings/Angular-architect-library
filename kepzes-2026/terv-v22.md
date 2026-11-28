# Átalakítási terv – Angular 22 design system képzés

Alap: a résztvevők válaszai (2026.11.26.) + a `review-2026` branch állapota.

## 0. Döntések (2026.11.26.)

| Kérdés | Döntés |
|--------|--------|
| Registry, scope | **Saját npm fiók** (npmjs.com), a csomag is oda kerül. Élesben a cég a saját registryjébe teszi át |
| Design system | **Saját komponens és témázás is**, mindkettő NG-Zorro alapon |
| Űrlapok | **Signal Forms** a fő ág (`main`). Külön **`reactive-forms`** ágon ugyanez Reactive Formsszal + CVA-val |
| Résztvevők | A 3 fő egy autóipari beszállító gyárában dolgozik (2026.11.27-i információ). Az ügyfél nevét a repóba nem írjuk |
| Téma / domain | **Gyártósor portál** (shop floor): Andon tábla, selejtrögzítés, műszakátadás; fogyasztó app: raktári átvétel. **Kitalált** gyár és adatok, a cég neve és valós folyamata nélkül |
| Saját probléma | Nincs, ezért a tartalék időt a gyakorlásra fordítjuk |
| Nyelv | **Magyar** anyag: README, feladatleírások, kódkommentek. Az azonosítók (osztály-, változó-, fájlnevek) angolul maradnak, ahogy az iparban szokás |
| Forma | **Online, Teams**, a résztvevők a saját gépükön dolgoznak |
| npm fiók | **`cherryapp`**, a csomag neve **`@cherryapp/ds`** |
| Napirend | **4×90 perc:** 09:00–10:30, 10:40–12:10, 13:00–14:30, 14:40–16:10 (360 perc) |
| Repó | **Ugyanez a repó, `review-2026` ág.** A régi anyag a `v17/` mappába került (és a `v17` tag is jelöli) |
| Kommunikáció a céggel | Józsi intézi, tőlünk nem megy levél |
| Előadói segéd | **assistant-lecturer**: terv a `kepzes-2026/assistant-lecturer-terv.md`-ben, fejlesztés a hétvégén |

## 1. Mit jelentenek a válaszok

| Válasz | Következmény a tananyagra |
|--------|---------------------------|
| Angular 19 és 22, a 19-esek 22-re mennek → a legfrissebb kell | **Angular 22**. A 23-as csak 2027 júniusában jön, mert az Angular éves ciklusra állt át, így a 22 egy évig a legfrissebb marad. A 19→22 frissítésről legyen egy rövid blokk |
| Nincs Nx | **Angular CLI workspace** (`ng g library`, ng-packagr). Az Nx-ből legfeljebb 10 perc összevetés marad |
| Belső design system, npm csomagként; később közös service-ek és validátorok, külön repókban | Fő példa: **design system library**, secondary entry pointokkal (`/button`, `/form-controls`, `/validators`). A fogyasztó app **külön repóban**, ahogy náluk is lesz |
| Céges npm registry | Scoped csomag, `.npmrc`, `publishConfig`, auth. A valódi csomag az oktató npm fiókjába megy (élőben publikálva). A résztvevők helyi **Verdaccióba** publikálnak, így senkinek nem kell az oktató tokenje, és a céges registry `.npmrc` mintája is bemutatható |
| NG-Zorro | A Bootstrap helyett **NG-Zorro** (`ng-zorro-antd` 22.x): wrapper komponensek, téma, ikonok, globális konfiguráció |
| Nem tesztelnek | **Tesztelés a nulláról, Vitesttel** (az Angular CLI alapértelmezése). Először validátorok (gyors siker), utána komponensek. Nem cél, hogy mindenre legyen teszt |
| 2 kezdő + 1 tapasztalt | Kész kiinduló repó **lépésenkénti git tagekkel**, előzetes olvasnivaló a kezdőknek, plusz feladatok a tapasztaltnak |
| Van telepítési jog, céges registry | Telepítési útmutató a nap előtt. Node **22.22.3+** vagy 24.15+ (ezt az ng-zorro 22 megköveteli, és az Angular 22 már nem támogatja a Node 20-at) |

## 2. Új repo vagy átalakítás?

| Terület | Most (`review-2026`, v17) | Kell (v22) | Mennyi marad? |
|---------|---------------------------|------------|---------------|
| Workspace | Nx 19 | Angular CLI | 0% |
| Angular | 17.3, zone.js, Default CD | 22, zoneless, OnPush az alapértelmezés | ~10% (a fogalmak) |
| UI | Bootstrap + Font Awesome | NG-Zorro | 0% |
| Űrlapelemek | ControlValueAccessor + Reactive Forms | Signal Forms `FormValueControl` (Reactive Formsszal is működik) | ~30% (a koncepció, a teszt-ötletek) |
| Teszt | Jest + Playwright | Vitest (+ opcionálisan Playwright) | ~20% (a tesztesetek logikája) |
| Publikálás | publikus npm | céges registry, scope, Verdaccio | ~40% (semver, `npm pack`) |
| README | Nx-specifikus | CLI-specifikus | ~25% (peer deps, public API, assetek) |

**Javaslat volt: új repó.** Szinte minden réteg cserélődik. **Döntés:** marad ez a repó, de az új anyag a gyökérben van (`ds-workspace/`, `consumer-app/`), a régi a `v17/` mappában, így a diffek nem keverednek.
- A régi repó maradjon archívumként. A `v17` tag már jelöli a javított állapotot, a `review-2026` mehet a `main`-be.
- Javasolt név: `angular-design-system` (munkacím).
- Átvihető részek: a review tanulságai, a README-ből a peer dependency / public API / semver magyarázatok, a CVA-becsomagolás mintája (új implementációval).

### A repó szerkezete (elkészült, `review-2026`)

```
ds-workspace/                     ← Angular CLI workspace
  projects/ds/                    ← @cherryapp/ds (library, @angular/build:library)
    src/core/                     ← provideDs(), DS_CONFIG, DsTheme
    src/button/                   ← DsButton
    src/form-field/               ← DsFormField
    src/status/                   ← DsStatusBadge (Andon színek)
    src/form-controls/            ← DsLotNumberInput, DsQuantityInput, DsShiftPicker
    src/validators/               ← tiszta TS + Signal Forms + Reactive Forms
    src/lines/                    ← LineDirectory (httpResource), provideLineDirectory()
    src/styles/tokens.css         ← design tokenek
  projects/portal/                ← Gyártósor portál: Kezdőlap, Andon tábla, Selejtrögzítés, Műszakátadás, Beállítások
  verdaccio/                      ← helyi registry
  scripts/check-env.mjs
consumer-app/                     ← Raktári átvétel: külön app, npm-ről / Verdaccióból telepít
```
- Belépési pontok a `package.json` `exports` mezőjében (Angular 22 library builder, nincs `ng-package.json`).
- Lépések: `step-01-workspace` … `step-08-publish` tagek.

### Ágak
| Ág | Űrlapok | Űrlapelemek | Tagek |
|----|---------|-------------|-------|
| `review-2026` | Signal Forms (`form()`, `[formField]`) | `FormValueControl` | `step-01` … `step-08` |
| `reactive-forms` | Reactive Forms (`FormGroup`, `NonNullableFormBuilder`) | `ControlValueAccessor` | `step-04-reactive` … `step-08-reactive` |

- A `reactive-forms` ág a `step-03-design-system` tagről ágazik el (addig közös). Csak a 4–5. lépés tér el.
- A validátorok mindkét ágon **ugyanazok a pure TS függvények**, csak vékony adapter tér el (Signal Forms validator és `ValidatorFn`). Ez önmagában tanítási pont.
- A képzésen a `review-2026` megy. A `reactive-forms` ágból a 4. blokkban 10 perc összevetés, utána otthoni anyag a 19-es kódbázisukhoz.
- **Ellenőrizve (teszt):** a `FormValueControl` elemek `[formControl]`-lal, Reactive Formsban is működnek (érték, touched, disable). A `reactive-forms` ág ezért főleg az űrlapok és a CVA-minta miatt kell, a design system komponenseit nem kell duplikálni.

## 3. Tematika (4×90 perc)

| Sáv | Idő | Blokk | Perc | Tartalom | Step tag |
|-----|-----|-------|------|----------|----------|
| **1.** | 09:00–10:30 | Indulás | 10 | Menetrend, Teams-szabályok, `npm run check-env` | – |
| | | Angular 22 gyorstalpaló | 30 | standalone, signals, `input()`/`output()`/`model()`, OnPush + zoneless alapból; 19→22 frissítési út | – |
| | | Library workspace | 50 | `ng new --no-create-application`, `ng g library`, ng-packagr, public API, secondary entry pointok, peerDependencies, `ng build ds` | `step-01`, `step-02` |
| **2.** | 10:40–12:10 | Design system NG-Zorrón | 90 | Témázás vagy saját komponens? `provideDs()` (NzConfig, i18n, ikonok), design tokenek, Andon színek, sötét mód; `DsButton`, `DsFormField`, `DsStatusBadge` | `step-03` |
| **3.** | 13:00–14:30 | Saját űrlapelemek | 60 | Signal Forms, `FormValueControl`: lot-szám-, darabszám-mező, műszakválasztó; 10' CVA-összevetés (`reactive-forms` ág) | `step-04` |
| | | Validátorok | 30 | Pure TS validátorok + Signal Forms adapter; mezők közötti (lot ↔ sor) és feltételes szabályok | `step-05` |
| **4.** | 14:40–16:10 | Közös service | 15 | `InjectionToken` + `provideX()`, `httpResource`, automatikus frissítés: Andon tábla | `step-06` |
| | | Tesztelés | 35 | Vitest + `ng test`: validátor, komponens, űrlap | `step-07` |
| | | Publikálás, verziózás | 35 | semver, `npm pack`, Verdaccio, npmjs (`@cherryapp`), consumer-app | `step-08` |
| | | Zárás | 5 | Összefoglaló, otthoni anyag | – |

Összesen 360 perc. A sávok közti szünetek: 10', ebéd 50', 10'.

### 3a. Online (Teams) lebonyolítás

**Napirend:** 4×90 perc (ld. 3. pont). Online a 90 perc hosszú, ezért minden sávban 2–3 rövid gyakorlás van, és sáv közepén 2–3 perc „nyújtózás”.

| Mit | Hogyan |
|-----|--------|
| **Előzetes telepítési próba** | 30', 2–3 nappal a képzés előtt, Teamsen. Node, `npm i` a céges registryn keresztül, `ng serve`, Verdaccio indítás, és a csomag telepítése npmjs-ről. Így a reggel nem telepítéssel megy el |
| Képernyőmegosztás | VS Code nagy betűmérettel (18–20 pt), egyszerűsített téma, terminál külön panelen. A megosztás csak az ablakra korlátozódjon, ne az egész képernyőre |
| Parancsok, kódrészletek | Teams chat helyett a repó `PARANCSOK.md` fájlja blokkonként: onnan másolják (a chat elrontja a formázást) |
| Lemaradás | Step tagek: `git checkout step-05` (ld. 2. pont). Szóban is jelezhetik, vagy 🖐 reakcióval |
| Kezdők támogatása | A gyakorlatoknál **breakout room**: a tapasztalt résztvevő + egy kezdő, a másik kezdő az oktatóval; blokkonként csere. Ha valaki elakad, megosztja a saját képernyőjét |
| Felvétel | Ha a cég engedi, Teams-felvétel; a step tagek és a README miatt utólag is követhető |
| Visszajelzés | Blokkonként 1 perc: „mehetünk tovább?” (szavazás vagy reakció) |


Kimarad vagy opcionális:
- **Storybook:** design systemhez nagyon hasznos, de Angular 22 alatt bizonytalan (ld. 6. pont). Feladat a tapasztaltnak, vagy egy 2. napra.
- **Nx:** csak 10 perc összevetés a 2. blokkban, mivel külön repókban gondolkodnak.

## 4. Szintkülönbség (2 kezdő + 1 tapasztalt)

- **Előtte (kezdőknek, ~2–3 óra):** az angular.dev hivatalos tutorialja (komponensek, signals, űrlapok). Linkeket küldök.
- **Közben:** minden blokk elején ugyanaz a kiinduló tag, így senki nem marad le véglegesen.
- **Plusz feladatok a tapasztaltnak:** `ng add` schematic a libhez, Storybook-próba, secondary entry pointok közti függőségek, bundle-méret elemzése.
- A saját probléma(ik) megbeszélése a tapasztalt résztvevő tapasztalatára építhet.

## 5. Előkészítési munka (becslés)

| Feladat | Óra |
|---------|-----|
| Új repó, workspace, playground (Gyártósor portál), Verdaccio config | 2 |
| `ds` library: entry pointok, `provideDs()`, NG-Zorro integráció, téma (tokenek, sötét mód) | 5 |
| `DsButton` + `DsFormField` + 3 űrlapelem (`FormValueControl`) | 6 |
| `reactive-forms` ág: CVA-s űrlapelemek, Reactive űrlapok, adapterek, tesztek, tagek | 5 |
| Validátorok + konfigurálható service | 2 |
| Vitest tesztek (a megoldásokhoz és a gyakorlatokhoz) | 3 |
| consumer-app repó + publish flow | 2 |
| Lépésenkénti tagek, feladatleírások | 3 |
| README / handout magyarul + `PARANCSOK.md` blokkonként | 4 |
| Telepítési útmutató + `check-env` script + előzetes próba megtartása | 2 |
| 19→22 frissítési demó (egy kis 19-es app frissítése) | 2 |
| Próbafuttatás tiszta gépen, Node 22-vel és 24-gyel | 2 |
| **Összesen** | **~38** |

## 6. Kockázatok

| Kockázat | Hatás | Kezelés |
|----------|-------|---------|
| Élő publikálás npmjs-re (2FA, hálózat) | A publish demó elakad | Előre bejelentkezve, granular access token; tartalék: előre publikált verzió + Verdaccio |
| Két ág karbantartása | Eltérő javítások | A közös rész (`step-01`–`03`, validátorok, téma) csak a `main`-en változik, a `reactive-forms` rebase-eli |
| Verdaccio 7 Node 24-et kér | A helyi registry nem indul Node 22-n | A script a 6-os Verdacciót használja (Node ≥ 22) |
| Storybook + Angular 22 (TypeScript 6) peer-ütközés | Telepítési hiba | Opcionális marad; előtte ki kell próbálni az aktuális verzióval |
| Az ng-zorro 22-ben API-k szűntek meg (pl. `nz-input-group`) | A 19-es kódjukból vett minták nem fordulnak | A 3. blokkban rámutatni; a frissítési blokkban az ng-zorro migrációs guide |
| A kezdők lassabban haladnak | A 4–7. blokk csúszik | Step tagek; a 6. és 7. blokkból lehet rövidíteni (a megoldások a repóban vannak) |
| Node-verzió (20-as gépek) | Az Angular 22 nem indul | A telepítési útmutatóban kötelező ellenőrzés + `check-env` script |
| A céges registry nem tükrözi az npmjs-t, vagy kiszűri a külső scope-ot (`@cherryapp`) | A consumer-app nem tudja telepíteni a csomagot | Az előzetes próbán kipróbálni. Tartalék: projektszintű `.npmrc` (`@cherryapp:registry=https://registry.npmjs.org/`), Verdaccio, vagy `npm pack` tarball |
| Céges gépen tiltott a helyi port vagy a Docker | A Verdaccio nem indul | `npx verdaccio` Docker nélkül; ha a port is tiltott, akkor tarball (`npm pack`) |
| Online figyelem, hálózati megszakadás | Lemaradás | Rövid blokkok, step tagek, felvétel |

## 7. Nyitott kérdések

Minden tartalmi kérdés eldőlt (ld. 0. pont). A cég felé a logisztikát (időpont, előzetes próba, helyi port, felvétel) Józsi intézi.

## 8. Ütemezés

1. ✅ Első verzió a `review-2026` ágon: `ds-workspace/` (library + Gyártósor portál), `consumer-app/` (Raktári átvétel), README-k, step tagek.
2. `reactive-forms` ág a `step-03` tagről (4–5. lépés Reactive Formsszal + CVA-val).
3. assistant-lecturer fejlesztése (hétvége).
4. Próbafuttatás tiszta gépen, telepítési útmutató kiküldése legalább 1 héttel előtte.
5. Előzetes telepítési próba Teamsen 2–3 nappal előtte.
