# Átalakítási terv – Angular 22 design system képzés

Alap: a résztvevők válaszai (2026.11.26.) + a `review-2026` branch állapota.

## 0. Döntések (2026.11.26.)

| Kérdés | Döntés |
|--------|--------|
| Registry, scope | **Saját npm fiók** (npmjs.com), a csomag is oda kerül. Élesben a cég a saját registryjébe teszi át |
| Design system | **Saját komponens és témázás is**, mindkettő NG-Zorro alapon |
| Űrlapok | **Signal Forms** a fő ág (`main`). Külön **`reactive-forms`** ágon ugyanez Reactive Formsszal + CVA-val |
| Téma / domain | **Általános** (az ügyfél nem mondott konkrétumot). Munkacím: „Ügyfélportál”: regisztráció, profil, beállítások. Magyar mezők: adószám, irányítószám, telefonszám, Ft-összeg |
| Saját probléma | Nincs, ezért a tartalék időt a gyakorlásra fordítjuk |
| Nyelv | **Magyar** anyag: README, feladatleírások, kódkommentek. Az azonosítók (osztály-, változó-, fájlnevek) angolul maradnak, ahogy az iparban szokás |
| Forma | **Online, Teams**, a résztvevők a saját gépükön dolgoznak |

Nyitott: melyik npm fiók legyen (`cherryapp` vagy `cherry-neumann`)? Ettől függ a scope, pl. `@cherryapp/ds`.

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

**Javaslat: új repó.** Szinte minden réteg cserélődik, így az átalakított repó diffje csak zavarná a résztvevőket.
- A régi repó maradjon archívumként. A `v17` tag már jelöli a javított állapotot, a `review-2026` mehet a `main`-be.
- Javasolt név: `angular-design-system` (munkacím).
- Átvihető részek: a review tanulságai, a README-ből a peer dependency / public API / semver magyarázatok, a Rating és az országválasztó ötlete (új implementációval).

### Az új repó szerkezete

```
angular-design-system/            ← Angular CLI workspace (ng new --no-create-application)
  projects/
    ds/                           ← @cherryapp/ds (library, ng-packagr)
      button/                     ← secondary entry: @cherryapp/ds/button
      form-controls/              ← @cherryapp/ds/form-controls (rating, adószám, Ft-input)
      validators/                 ← @cherryapp/ds/validators (pure TS, minden form API-val működik)
      core/                       ← @cherryapp/ds/core (provideDs(), InjectionTokenek, téma)
    playground/                   ← demo app: „Ügyfélportál” (regisztráció, profil, beállítások)
  verdaccio/                      ← helyi registry config (céges registry helyett)
consumer-app/                     ← KÜLÖN repó: a csomagot a registryből telepíti
```
- A scope (`@cherryapp`) az oktató npm fiókja. A cég élesben a sajátjára cseréli (1 sor a `package.json`-ban + az importok).
- A lépéseket git tagek jelölik (`step-01-workspace` … `step-08-publish`). Ha valaki lemarad, `git checkout step-05` és megy tovább.

### Ágak
| Ág | Űrlapok | Űrlapelemek | Tagek |
|----|---------|-------------|-------|
| `main` | Signal Forms (`form()`, `[field]`) | `FormValueControl` | `step-01` … `step-08` |
| `reactive-forms` | Reactive Forms (`FormGroup`, `NonNullableFormBuilder`) | `ControlValueAccessor` | `step-04-reactive` … `step-08-reactive` |

- A `reactive-forms` ág a `step-03` tagről ágazik el (addig közös). Csak a 4–5. blokk tér el.
- A validátorok mindkét ágon **ugyanazok a pure TS függvények**, csak vékony adapter tér el (Signal Forms validator és `ValidatorFn`). Ez önmagában tanítási pont.
- A képzésen a `main` megy. A `reactive-forms` ágból a 4. blokkban 10 perc összevetés, utána otthoni anyag a 19-es kódbázisukhoz.
- Érdekesség a 4. blokkhoz: a `main` ág `FormValueControl` elemei Reactive Formsszal is működnek, így átmeneti időszakban nem kell két változatot fenntartani.

## 3. Tematika (1 nap, ~7 óra tanítás)

| # | Idő | Blokk | Tartalom | Gyakorlat |
|---|-----|-------|----------|-----------|
| 0 | 20' | Indulás | Bemutatkozás, menetrend, Teams-szabályok (ld. 3a), gyors `check-env` (a telepítés már az előzetes próbán megvolt) | `npm run check-env` |
| 1 | 45' | Angular 22 gyorstalpaló | standalone, signals, `input()` / `output()` / `model()`, OnPush és zoneless mint alapértelmezés. 19→22 frissítési út (`ng update` lépésenként, a 19→20→21→22 sorrend) | Kis komponens átírása signal inputokra |
| 2 | 60' | Library workspace | `ng new --no-create-application`, `ng g library`, ng-packagr, public API, secondary entry pointok, peerDependencies (Angular, ng-zorro-antd), build, `npm pack` | `@training/ds` váz + `button` entry |
| 3 | 60' | Design system NG-Zorrón | Mikor elég a **témázás**, és mikor kell **saját komponens**? Téma: design tokenek, CSS változók / Less, sötét mód, `provideDs()` (NzConfig: alapértelmezett méretek, ikonok). Saját komponens: `DsButton` az `nz-button` köré rögzített variánsokkal, `DsFormField` (címke + hibaüzenet + segédszöveg egységesen) | Saját téma (márkaszín, sötét mód) + `DsButton` + `DsFormField` a playgroundban |
| 4 | 75' | Saját űrlapelemek | `FormValueControl` (Signal Forms), ami **Reactive Formsszal is működik**, így a 19-ből frissített appokban is használható. 10 perc: ugyanez a `reactive-forms` ágon CVA-val | Rating, adószám-input, Ft-input a regisztrációs űrlapon |
| 5 | 45' | Közös validátorok, service-ek | Pure TS validátorok (`/validators`), konfigurálható service `InjectionToken` + `provideX(config)` mintával, `httpResource`. Mikor kerüljön külön csomagba vagy repóba | Adószám- és IBAN-validátor, API-kliens config |
| 6 | 45' | Tesztelés a nulláról | Vitest + `ng test`, validátor unit teszt, komponens teszt (TestBed), coverage. Mit érdemes tesztelni egy design systemben | 5–6 teszt a saját kódra |
| 7 | 45' | Publikálás és verziózás | Scope, `.npmrc` (npmjs és céges registry minta), `publishConfig`, semver, changelog, breaking change kezelése több fogyasztó repónál. Az oktató élőben publikál npmjs-re; a résztvevők Verdaccióba, majd telepítenek a consumer-app repóba | 0.1.0 → 0.2.0 kiadás |
| 8 | 15' | Zárás | Összefoglaló, otthoni anyag (`reactive-forms` ág, Storybook), következő lépések | – |

Összesen 410 perc, ebben nincsenek benne a szünetek.

### 3a. Online (Teams) lebonyolítás

**Napirend:** 9:00–17:00. Kb. 50 percenként 10' szünet (6×10'), plusz 45' ebéd. Online 7 óra fárasztóbb, mint jelenlétben, ezért minden blokk végén van egy rövid gyakorlás.

| Mit | Hogyan |
|-----|--------|
| **Előzetes telepítési próba** | 30', 2–3 nappal a képzés előtt, Teamsen. Node, `npm i` a céges registryn keresztül, `ng serve`, Verdaccio indítás, és a csomag telepítése npmjs-ről. Így a reggel nem telepítéssel megy el |
| Képernyőmegosztás | VS Code nagy betűmérettel (18–20 pt), egyszerűsített téma, terminál külön panelen. A megosztás csak az ablakra korlátozódjon, ne az egész képernyőre |
| Parancsok, kódrészletek | Teams chat helyett a repó `PARANCSOK.md` fájlja blokkonként: onnan másolják (a chat elrontja a formázást) |
| Lemaradás | Step tagek: `git checkout step-05` (ld. 2. pont). Szóban is jelezhetik, vagy 🖐 reakcióval |
| Kezdők támogatása | A gyakorlatoknál **breakout room**: Róbert + egy kezdő, a másik kezdő az oktatóval; blokkonként csere. Ha valaki elakad, megosztja a saját képernyőjét |
| Felvétel | Ha a cég engedi, Teams-felvétel; a step tagek és a README miatt utólag is követhető |
| Visszajelzés | Blokkonként 1 perc: „mehetünk tovább?” (szavazás vagy reakció) |


Kimarad vagy opcionális:
- **Storybook:** design systemhez nagyon hasznos, de Angular 22 alatt bizonytalan (ld. 6. pont). Feladat a tapasztaltnak, vagy egy 2. napra.
- **Nx:** csak 10 perc összevetés a 2. blokkban, mivel külön repókban gondolkodnak.

## 4. Szintkülönbség (2 kezdő + 1 tapasztalt)

- **Előtte (kezdőknek, ~2–3 óra):** az angular.dev hivatalos tutorialja (komponensek, signals, űrlapok). Linkeket küldök.
- **Közben:** minden blokk elején ugyanaz a kiinduló tag, így senki nem marad le véglegesen.
- **Plusz feladatok a tapasztaltnak:** `ng add` schematic a libhez, Storybook-próba, secondary entry pointok közti függőségek, bundle-méret elemzése.
- A saját probléma(ik) megbeszélése Róbert tapasztalatára építhet.

## 5. Előkészítési munka (becslés)

| Feladat | Óra |
|---------|-----|
| Új repó, workspace, playground (Ügyfélportál), Verdaccio config | 2 |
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
| Storybook + Angular 22 (TypeScript 6) peer-ütközés | Telepítési hiba | Opcionális marad; előtte ki kell próbálni az aktuális verzióval |
| Az ng-zorro 22-ben API-k szűntek meg (pl. `nz-input-group`) | A 19-es kódjukból vett minták nem fordulnak | A 3. blokkban rámutatni; a frissítési blokkban az ng-zorro migrációs guide |
| A kezdők lassabban haladnak | A 4–7. blokk csúszik | Step tagek; a 6. és 7. blokkból lehet rövidíteni (a megoldások a repóban vannak) |
| Node-verzió (20-as gépek) | Az Angular 22 nem indul | A telepítési útmutatóban kötelező ellenőrzés + `check-env` script |
| A céges registry nem tükrözi az npmjs-t, vagy kiszűri a külső scope-ot (`@cherryapp`) | A consumer-app nem tudja telepíteni a csomagot | Az előzetes próbán kipróbálni. Tartalék: projektszintű `.npmrc` (`@cherryapp:registry=https://registry.npmjs.org/`), Verdaccio, vagy `npm pack` tarball |
| Céges gépen tiltott a helyi port vagy a Docker | A Verdaccio nem indul | `npx verdaccio` Docker nélkül; ha a port is tiltott, akkor tarball (`npm pack`) |
| Online figyelem, hálózati megszakadás | Lemaradás | Rövid blokkok, step tagek, felvétel |

## 7. Nyitott kérdések

A nyelv és a forma eldőlt (ld. 0. pont). Maradt:
1. **npm fiók:** `cherryapp` vagy `cherry-neumann` (belső döntés).
2. **Időpont** és az előzetes telepítési próba időpontja. (a céget kérdezni)
3. **Céges korlátozások:** szabad-e a helyi port (Verdaccio), a Teams-felvétel, és elérhető-e az npmjs-en lévő `@cherryapp` scope a céges registryn keresztül? (a céget kérdezni, az előzetes próbán ellenőrizni)

## 8. Ütemezés

1. npm fiók eldöntése, a 7/2–3. kérdés kiküldése a cégnek.
2. Repóváz + 2–3. blokk (`main`).
3. 4–7. blokk a `main`-en, utána a `reactive-forms` ág a `step-03`-ról.
4. Próbafuttatás, telepítési útmutató kiküldése legalább 1 héttel a képzés előtt.
5. Előzetes telepítési próba Teamsen 2–3 nappal előtte.
