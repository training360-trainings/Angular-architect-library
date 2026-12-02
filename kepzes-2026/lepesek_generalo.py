#!/usr/bin/env python3
"""
A lepesek/*.md fájlok előállítása a step tagekből.
A kézzel írt részek (cél, parancsok, ellenőrzés) itt vannak; a kód mindig a git tagből jön,
így a leírás és a tag nem csúszhat el egymástól.

Futtatás a repó gyökeréből:  python3 kepzes-2026/lepesek_generalo.py
"""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "lepesek"
REPO = "https://github.com/training360-trainings/Angular-architect-library"

LANG = {".ts": "ts", ".html": "html", ".css": "css", ".json": "json", ".yaml": "yaml", ".mjs": "js", ".md": "markdown"}


def git(*args: str) -> str:
    return subprocess.run(["git", "-C", str(ROOT), *args], check=True, capture_output=True, text=True).stdout


def show(tag: str, path: str) -> str:
    return git("show", f"{tag}:{path}").rstrip("\n")


def diff(prev: str, tag: str, path: str) -> str:
    out = git("diff", "--no-color", "-U2", prev, tag, "--", path)
    # A fejléc (diff --git, index, ---, +++) helyett csak a hunkok kellenek
    lines = [l for l in out.splitlines() if not l.startswith(("diff --git", "index ", "--- ", "+++ "))]
    return "\n".join(lines)


def fence(lang: str, body: str) -> str:
    return f"```{lang}\n{body}\n```"


# Fájl-utasítások: ("new", path) teljes tartalom · ("diff", path) módosítás · ("full", path, megjegyzés) teljes tartalom
# a CLI által generált fájl helyére · ("del", path) törlés · ("note", szöveg)
STEPS = [
    {
        "file": "01-workspace.md",
        "tag": "step-01-workspace",
        "prev": None,
        "title": "1. lépés – Workspace, library váz, Gyártósor portál",
        "slot": "1. sáv (09:00–10:30), kb. 25 perc",
        "goal": "Üres Angular CLI workspace, benne egy library (`ds`) és egy alkalmazás (`portal`). Az app NG-Zorro elrendezést kap (fejléc, menü, tartalom), egyelőre egy Kezdőlappal.",
        "commands": """# a repó gyökerében (ahol a ds-workspace mappa lesz)
npx @angular/cli@22 new ds-workspace --no-create-application --skip-git --defaults
cd ds-workspace
npx ng g library ds --prefix=ds
npx ng g application portal --style=css --routing --ssr=false --defaults
npm i ng-zorro-antd@^22.2.1""",
        "say": [
            "`--no-create-application`: a library és az app egyenrangú projekt a `projects/` alatt.",
            "Angular 22-ben a library builder `@angular/build:library`, nincs `ng-package.json` (a 2. lépésben látszik).",
            "A tesztfuttató alapból Vitest (`ng test`).",
        ],
        "files": [
            ("note", "A `ng g library` által generált `projects/ds/src/lib/ds.spec.ts` törölhető (a 7. lépésben írunk teszteket)."),
            ("del", "ds-workspace/projects/ds/src/lib/ds.spec.ts"),
            ("note", "`angular.json` → `projects.portal.architect.build`: a `styles` tömb elejére az NG-Zorro CSS, a `production` `initial` budget 1.2MB / 2MB (a teljes NG-Zorro CSS kb. 570 kB). Csak ezt a két részt kell átírni:"),
            ("snippet", "json", """"styles": [
  "node_modules/ng-zorro-antd/ng-zorro-antd.variable.min.css",
  "projects/portal/src/styles.css"
],
…
"budgets": [
  { "type": "initial", "maximumWarning": "1.2MB", "maximumError": "2MB" },
  { "type": "anyComponentStyle", "maximumWarning": "4kB", "maximumError": "8kB" }
]"""),
            ("note", "`projects/portal/src/index.html`: `lang=\"hu\"`, `<title>Gyártósor portál</title>`."),
            ("full", "ds-workspace/projects/portal/src/app/app.config.ts", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/portal/src/app/app.routes.ts", "felülírja a generáltat"),
            ("new", "ds-workspace/projects/portal/src/app/pages/home/home.ts"),
            ("full", "ds-workspace/projects/portal/src/app/app.ts", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/portal/src/app/app.html", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/portal/src/app/app.css", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/portal/src/styles.css", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/portal/src/app/app.spec.ts", "felülírja a generáltat"),
        ],
        "check": """npx ng serve portal        # http://localhost:4200 – kék fejléc, „Gyártósor portál”, Kezdőlap
npx ng test portal --watch=false   # 1 teszt zöld""",
        "pitfalls": [
            "`Node.js version … detected` → Node 24 LTS kell (ld. fő README, Telepítés).",
            "Teszt: `the icon home-o does not exist` → tesztben `provideNzIconsTesting()` kell (benne van az `app.spec.ts`-ben).",
        ],
    },
    {
        "file": "02-library.md",
        "tag": "step-02-library",
        "prev": "step-01-workspace",
        "title": "2. lépés – `@cherryapp/ds` csomag, belépési pontok, `DsButton`",
        "slot": "1. sáv (09:00–10:30), kb. 25 perc",
        "goal": "A library valódi csomagnevet kap (`@cherryapp/ds`), és az első **másodlagos belépési pontot** (`@cherryapp/ds/button`). Az app fejlesztéskor a library forrását használja (`tsconfig.json` `paths`).",
        "commands": """# a ds-workspace mappában
# komponens: a CLI hozza létre a mappát és a fájlt, a library előtagjával (ds-button)
npx ng g c button --project ds --path projects/ds/src/button --flat --inline-template --inline-style --skip-tests
# a generált projects/ds/src/lib mappa törölhető""",
        "after": """npm run build:ds          # a lenti package.json scriptekkel; előtte: npx ng build ds""",
        "say": [
            "Belépési pont = egy sor a library `package.json` `exports` mezőjében + egy `public-api.ts`.",
            "A `paths` a forráskódra mutat → nincs külön build fejlesztéskor. A CLI alapból a `dist/ds`-re mutatna.",
            "Saját gomb az `nz-button` köré: a design system dönti el, milyen változatok vannak.",
            "`ng g c`: a szelektor előtagja (`ds-`) a library `prefix` beállításából jön. A `--path` kell, különben a `src/lib` alá generál. A CLI `Button` osztályt ad; a library-ben `Ds` előtagot használunk (`DsButton`) – a bemásolt teljes tartalom már így van.",
        ],
        "files": [
            ("diff", "ds-workspace/projects/ds/package.json"),
            ("del", "ds-workspace/projects/ds/src/lib/ds.ts"),
            ("full", "ds-workspace/projects/ds/src/public-api.ts", "felülírja a generáltat"),
            ("new", "ds-workspace/projects/ds/src/button/public-api.ts"),
            ("full", "ds-workspace/projects/ds/src/button/button.ts", "felülírja a generáltat"),
            ("diff", "ds-workspace/tsconfig.json"),
            ("diff", "ds-workspace/package.json"),
            ("diff", "ds-workspace/projects/portal/src/app/pages/home/home.ts"),
        ],
        "check": """npm run build:ds   # dist/ds: fesm2022/cherryapp-ds-button.mjs is
npm start          # Kezdőlap: 5 gomb, a kattintásszámláló nő""",
        "pitfalls": [
            "`Cannot find module '@cherryapp/ds/button'` → a `tsconfig.json` `paths` két sora hiányzik, vagy újra kell indítani az `npm start`-ot.",
        ],
    },
    {
        "file": "03-design-system.md",
        "tag": "step-03-design-system",
        "prev": "step-02-library",
        "title": "3. lépés – Design system NG-Zorrón: `provideDs()`, téma, tokenek, `DsFormField`, `DsStatusBadge`",
        "slot": "2. sáv (10:40–12:10), 90 perc",
        "goal": "Egy helyen beállítható design system (`provideDs()`), design tokenek CSS változókkal, futás közben váltható márkaszín és sötét mód, valamint két saját komponens: űrlapmező-keret és Andon állapotjelző.",
        "commands": """# a ds-workspace mappában
# nem komponens mappák (config, tokenek)
mkdir projects/ds/src/core
mkdir projects/ds/src/styles
# (mkdir: PowerShellben így jó; a régi cmd-ben fordított perjel kell: mkdir projects\\ds\\src\\core)
# komponensek
npx ng g c form-field --project ds --path projects/ds/src/form-field --flat --inline-template --inline-style --skip-tests
npx ng g c status-badge --project ds --path projects/ds/src/status --flat --inline-template --inline-style --skip-tests
npx ng g c pages/settings --project portal --inline-template --inline-style --skip-tests""",
        "say": [
            "Témázás vagy saját komponens? Ha csak szín/méret/nyelv változik: téma. Ha korlátozni vagy több elemet egységbe zárni kell: saját komponens.",
            "`DS_CONFIG` `InjectionToken` alapértékkel → a komponensek `provideDs()` nélkül (tesztben) is működnek.",
            "A `[formField]` CVA-s NG-Zorro elemekkel (itt `nz-radio-group`) is működik.",
            "Sötét mód: csarnoki kijelzőn, tableten ez a valódi érv.",
        ],
        "files": [
            ("diff", "ds-workspace/projects/ds/package.json"),
            ("new", "ds-workspace/projects/ds/src/core/ds-config.ts"),
            ("new", "ds-workspace/projects/ds/src/core/provide-ds.ts"),
            ("new", "ds-workspace/projects/ds/src/core/theme.ts"),
            ("new", "ds-workspace/projects/ds/src/core/public-api.ts"),
            ("new", "ds-workspace/projects/ds/src/styles/tokens.css"),
            ("diff", "ds-workspace/angular.json"),
            ("diff", "ds-workspace/projects/ds/src/button/button.ts"),
            ("full", "ds-workspace/projects/ds/src/form-field/form-field.ts", "felülírja a generáltat"),
            ("new", "ds-workspace/projects/ds/src/form-field/public-api.ts"),
            ("full", "ds-workspace/projects/ds/src/status/status-badge.ts", "felülírja a generáltat"),
            ("new", "ds-workspace/projects/ds/src/status/public-api.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/app.config.ts"),
            ("diff", "ds-workspace/projects/portal/src/styles.css"),
            ("diff", "ds-workspace/projects/portal/src/app/pages/home/home.ts"),
            ("full", "ds-workspace/projects/portal/src/app/pages/settings/settings.ts", "felülírja a generáltat"),
            ("diff", "ds-workspace/projects/portal/src/app/app.routes.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/app.ts"),
        ],
        "check": """npm start   # Kezdőlap: állapotjelzők (a „Hiba” villog); Beállítások: sötét mód és márkaszín azonnal vált
npm run build:ds   # dist/ds/styles/tokens.css is ott van""",
        "pitfalls": [
            "A sötét mód nem vált → az `angular.json` portal `assets` részéből hiányzik a `ng-zorro-antd.dark.min.css` (output: `themes`).",
            "Ikon hiányzik → az app ikonjait a `provideDs({ icons: [...] })` kapja (a `provideNzIcons` nem halmozódik).",
        ],
    },
    {
        "file": "04-form-controls.md",
        "tag": "step-04-form-controls",
        "prev": "step-03-design-system",
        "title": "4. lépés – Saját űrlapelemek Signal Formsszal (`FormValueControl`)",
        "slot": "3. sáv (13:00–14:30), kb. 60 perc",
        "goal": "Három saját űrlapelem: lot-szám (gépelés közben tagol), darabszám (ezres tagolás + „db”), műszakválasztó (egy CVA-s NG-Zorro elem becsomagolva). Két új oldal: Selejtrögzítés és Műszakátadás, egyelőre csak beépített validátorokkal.",
        "commands": """# a ds-workspace mappában
mkdir projects/portal/src/app/data
# űrlapelemek (a form-controls belépési pont mappáját is létrehozza)
npx ng g c lot-number-input --project ds --path projects/ds/src/form-controls --flat --inline-template --inline-style --skip-tests
npx ng g c quantity-input --project ds --path projects/ds/src/form-controls --flat --inline-template --inline-style --skip-tests
npx ng g c shift-picker --project ds --path projects/ds/src/form-controls --flat --inline-template --inline-style --skip-tests
# oldalak – ezeknek külön .html sablonjuk van
npx ng g c pages/scrap --project portal --inline-style --skip-tests
npx ng g c pages/handover --project portal --inline-style --skip-tests""",
        "say": [
            "`FormValueControl`: elég egy `value = model()`; a `disabled`, `invalid`, `touched` inputot és a `touch` outputot a `[formField]` köti be. Nincs `NG_VALUE_ACCESSOR`, `forwardRef`, `writeValue`.",
            "Ugyanez a vezérlő **Reactive Formsban is működik** (`[formControl]`) – a 7. lépés tesztje mutatja.",
            "`DsShiftPicker`: belül `ngModel` (CVA-s `nz-segmented`), kívül `FormValueControl` – minta bármelyik NG-Zorro elem becsomagolására.",
            "`form(model, schema, { submission })` + `<form [formRoot]>`: a beküldés csak érvényes űrlapnál fut.",
            "⚠ `[formField]` mellett nem lehet `maxlength`/`required` attribútum (NG8022) → a sémába (`maxLength(...)`).",
        ],
        "files": [
            ("full", "ds-workspace/projects/ds/src/form-controls/lot-number-input.ts", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/ds/src/form-controls/quantity-input.ts", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/ds/src/form-controls/shift-picker.ts", "felülírja a generáltat"),
            ("new", "ds-workspace/projects/ds/src/form-controls/public-api.ts"),
            ("diff", "ds-workspace/projects/ds/package.json"),
            ("new", "ds-workspace/projects/portal/src/app/data/production.ts"),
            ("full", "ds-workspace/projects/portal/src/app/pages/scrap/scrap.ts", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/portal/src/app/pages/scrap/scrap.html", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/portal/src/app/pages/handover/handover.ts", "felülírja a generáltat"),
            ("full", "ds-workspace/projects/portal/src/app/pages/handover/handover.html", "felülírja a generáltat"),
            ("diff", "ds-workspace/projects/portal/src/app/app.routes.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/app.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/app.config.ts"),
        ],
        "check": """npm start
# Selejtrögzítés: üres beküldés → 6× „Kötelező mező.”; lot-szám: 03261127014 → L03-261127-014
# Műszakátadás: a műszakválasztó az aktuális műszakon áll; beküldés után JSON az oldal alján""",
        "pitfalls": [
            "NG8022 → `maxlength` a template-ben; helyette `maxLength(path.x, n)` a sémában.",
            "A `ds-form-field` címkéje nem fókuszál → a belső inputnak `inputId`, a keretnek `for` kell, ugyanazzal az értékkel.",
        ],
    },
    {
        "file": "05-validators.md",
        "tag": "step-05-validators",
        "prev": "step-04-form-controls",
        "title": "5. lépés – Közös validátorok: formátum, mezők közötti és feltételes szabály",
        "slot": "3. sáv (13:00–14:30), kb. 30 perc",
        "goal": "`@cherryapp/ds/validators`: tiszta TS ellenőrzők (cikkszám, rendelés, lot-szám), Signal Forms szabályok és Reactive Forms adapterek. A Selejtrögzítés mezők közötti (lot ↔ sor), a Műszakátadás feltételes és `validate()`-es szabályt kap.",
        "commands": """# a ds-workspace mappában
mkdir projects/ds/src/validators""",
        "say": [
            "Három réteg: tiszta TS (bárhol futtatható) → Signal Forms szabály → Reactive Forms `ValidatorFn`.",
            "Üres értéket egyik szabály sem ellenőriz – arra a `required()` való.",
            "Mezők közötti szabály: `validate(path, ({ value, valueOf }) => …)` – a `valueOf()` másik mezőt olvas.",
            "Feltételes: `required(path, { when: ({ valueOf }) => … })`.",
            "Hibaüzenet `kind` szerint a `DS_CONFIG`-ból, `{expected}` behelyettesítéssel.",
        ],
        "files": [
            ("new", "ds-workspace/projects/ds/src/validators/production-validators.ts"),
            ("new", "ds-workspace/projects/ds/src/validators/signal-forms.ts"),
            ("new", "ds-workspace/projects/ds/src/validators/reactive-forms.ts"),
            ("new", "ds-workspace/projects/ds/src/validators/public-api.ts"),
            ("diff", "ds-workspace/projects/ds/package.json"),
            ("diff", "ds-workspace/projects/ds/src/core/ds-config.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/pages/scrap/scrap.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/pages/handover/handover.ts"),
        ],
        "check": """npm start
# Selejtrögzítés: sor = L02, lot = 03261127014 → „A lot-szám nem ehhez a sorhoz tartozik (várt sor: L02).”
#   lot = 02261332014 → „Érvénytelen lot-szám” (nincs 32-e); hibakód „Egyéb” → a megjegyzés kötelező
# Műszakátadás: legyártott 10, selejt 12 → „A selejt nem lehet több…”; „Nyitott hiba” bepipálva → megjegyzés kötelező""",
        "pitfalls": [
            "Saját hiba többletmezővel (`expected`) → előbb típusos változóba (`const error: LotLineMismatchError = …`), különben a TS objektumliterál-ellenőrzése jelez.",
        ],
    },
    {
        "file": "06-service.md",
        "tag": "step-06-service",
        "prev": "step-05-validators",
        "title": "6. lépés – Konfigurálható közös service és Andon tábla",
        "slot": "4. sáv (14:40–16:10), kb. 15 perc",
        "goal": "`@cherryapp/ds/lines`: `LINES_CONFIG` token + `provideLineDirectory()`, a `LineDirectory` `httpResource`-szal tölti a sorok állapotát. Ebből él az új Andon tábla (automatikus frissítéssel) és a Selejtrögzítés sorválasztója.",
        "commands": """# a ds-workspace mappában
mkdir projects/ds/src/lines
mkdir projects/portal/public/data
npx ng g c pages/andon --project portal --inline-template --inline-style --skip-tests""",
        "say": [
            "`InjectionToken` alapértékkel + `provideX(config)`: minden app a saját végpontját adja, a service kódja ugyanaz.",
            "`httpResource`: a válasz signal; `isLoading`, `error`, `reload()` beépítve.",
            "`autoRefresh()`: időzítő, amely a hívó komponens `DestroyRef`-jével áll le.",
            "Magyar szám-pipe-okhoz `LOCALE_ID` + `registerLocaleData` (1,3% és nem 1.3%).",
            "Élesben az ilyen service külön csomagba kerül, nem a design systembe.",
        ],
        "files": [
            ("new", "ds-workspace/projects/ds/src/lines/lines-config.ts"),
            ("new", "ds-workspace/projects/ds/src/lines/line-directory.ts"),
            ("new", "ds-workspace/projects/ds/src/lines/public-api.ts"),
            ("diff", "ds-workspace/projects/ds/package.json"),
            ("new", "ds-workspace/projects/portal/public/data/lines.json"),
            ("diff", "ds-workspace/projects/portal/src/app/app.config.ts"),
            ("full", "ds-workspace/projects/portal/src/app/pages/andon/andon.ts", "felülírja a generáltat"),
            ("diff", "ds-workspace/projects/portal/src/app/app.routes.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/app.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/data/production.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/pages/scrap/scrap.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/pages/scrap/scrap.html"),
        ],
        "check": """npm start
# Andon tábla: 5 kártya, állapotjelzővel és teljesítéssel; a „Frissítés” gomb újratölt
# Selejtrögzítés: a sorválasztó listája a lines.json-ból jön""",
        "pitfalls": [
            "Üres Andon tábla → a `lines.json` a `projects/portal/public/data/` alatt legyen (az `assets` innen másol).",
        ],
    },
    {
        "file": "07-tests.md",
        "tag": "step-07-tests",
        "prev": "step-06-service",
        "title": "7. lépés – Unit tesztek Vitesttel",
        "slot": "4. sáv (14:40–16:10), kb. 35 perc",
        "goal": "Kevés, de mintaértékű teszt: tiszta függvény (TestBed nélkül), saját vezérlő host komponenssel (Signal Forms és Reactive Forms), komponens inputokkal/outputtal, és egy oldal, amely `httpResource`-t használ.",
        "commands": "",
        "after": """# a ds-workspace mappában, a tesztfájlok után
npm test             # ds + portal egyszer
npm run test:watch   # ds figyelő módban, élő bemutatáshoz""",
        "say": [
            "Tiszta függvényt TestBed nélkül, `it.each`-csel – a legolcsóbb, legtöbbet érő teszt.",
            "Egyéni vezérlőt host komponensben tesztelünk: így a `[formField]` / `[formControl]` kötés is fut.",
            "`httpResource` tesztben: a kérést a `whenStable()` **előtt** kell kiszolgálni (`TestBed.tick()` → `expectOne().flush()`).",
            "NG-Zorro ikonok tesztben: `provideNzIconsTesting()`.",
        ],
        "files": [
            ("diff", "ds-workspace/package.json"),
            ("new", "ds-workspace/projects/ds/src/validators/production-validators.spec.ts"),
            ("new", "ds-workspace/projects/ds/src/form-controls/lot-number-input.spec.ts"),
            ("new", "ds-workspace/projects/ds/src/button/button.spec.ts"),
            ("new", "ds-workspace/projects/portal/src/app/pages/scrap/scrap.spec.ts"),
        ],
        "check": """npm test   # ds: 14 teszt, portal: 3 teszt – mind zöld""",
        "pitfalls": [
            "`Test timed out in 5000ms` egy `httpResource`-os oldalnál → a kérés kiszolgálása a `whenStable()` után van; tedd elé.",
        ],
    },
    {
        "file": "08-publish.md",
        "tag": "step-08-publish",
        "prev": "step-07-tests",
        "title": "8. lépés – Publikálás és a Raktári átvétel (fogyasztó app)",
        "slot": "4. sáv (14:40–16:10), kb. 35 perc",
        "goal": "A library publikálható csomag lesz; helyi registrybe (Verdaccio) publikáljuk, és egy **külön** alkalmazás (`consumer-app`, Raktári átvétel) npm csomagként telepíti – más márkaszínnel.",
        "commands": "",
        "say": [
            "`npm pack`: pontosan látszik, mi kerül a csomagba (fesm2022, types, styles, README, CHANGELOG).",
            "semver: 1.0 alatt a breaking change a **minor** verziót emeli. Verzióemelés: `cd projects/ds`, `npm version patch --no-git-tag-version`.",
            "A fogyasztó app a csomagot telepíti – nem lát forráskódot; ugyanaz a design system, másik márkaszín (`provideDs`).",
            "Céges registry: csak a `.npmrc` sora más (`@ceg:registry=…` + token).",
        ],
        "files": [
            ("diff", "ds-workspace/projects/ds/package.json"),
            ("diff", "ds-workspace/package.json"),
            ("new", "ds-workspace/verdaccio/config.yaml"),
            ("diff", "ds-workspace/.gitignore"),
            ("note", "Nem kötelező, de a csomagba kerül: `projects/ds/CHANGELOG.md`, és hozzá az `angular.json` ds `assets` sora:"),
            ("diff", "ds-workspace/angular.json"),
            ("cmd", "Csomag és helyi registry (ds-workspace)", """npm run pack:ds                 # dist/cherryapp-ds-0.1.0.tgz – mi kerül a csomagba?

# KÜLÖN terminálban, hagyd futni:
npm run registry                # http://localhost:4873

# vissza az első terminálba:
npm adduser --registry http://localhost:4873    # egyszer; bármilyen név/jelszó/e-mail
npm run publish:local"""),
            ("cmd", "Fogyasztó app létrehozása (a repó gyökerében)", """cd ..
npx @angular/cli@22 new consumer-app --skip-git --style=css --routing=false --ssr=false --defaults
cd consumer-app"""),
            ("note", "**consumer-app** – az `ng new` után ezeket kell létrehozni/átírni. Az `angular.json` `build.options` részében: NG-Zorro CSS + a csomag tokenjei a `styles`-ba, a sötét téma az `assets`-be, az initial budget 1.2MB / 2MB:"),
            ("snippet", "json", """"assets": [
  { "glob": "**/*", "input": "public" },
  { "glob": "ng-zorro-antd.dark.min.css", "input": "node_modules/ng-zorro-antd", "output": "themes" }
],
"styles": [
  "node_modules/ng-zorro-antd/ng-zorro-antd.variable.min.css",
  "node_modules/@cherryapp/ds/styles/tokens.css",
  "src/styles.css"
]"""),
            ("new", "consumer-app/.npmrc.example"),
            ("full", "consumer-app/src/app/app.config.ts", "felülírja a generáltat"),
            ("full", "consumer-app/src/app/app.ts", "felülírja a generáltat"),
            ("full", "consumer-app/src/app/app.html", "felülírja a generáltat"),
            ("full", "consumer-app/src/app/app.css", "felülírja a generáltat"),
            ("full", "consumer-app/src/app/app.spec.ts", "felülírja a generáltat"),
            ("cmd", "Telepítés és indítás (consumer-app)", """Copy-Item .npmrc.example .npmrc   # PowerShell; macOS/Linux: cp .npmrc.example .npmrc
npm i @cherryapp/ds ng-zorro-antd@^22.2.1
npm start -- --port 4300"""),
        ],
        "check": """# ds-workspace: npm run pack:ds → dist/cherryapp-ds-0.1.0.tgz
# Verdaccio: http://localhost:4873 → ott a @cherryapp/ds 0.1.0
# consumer-app: http://localhost:4300 – zöld gomb; lot 03261127014 + 24 db → „L03-261127-014 – 24 db”
cd consumer-app
npm test   # 1 teszt zöld""",
        "pitfalls": [
            "`ENEEDAUTH` → előbb `npm adduser --registry http://localhost:4873`.",
            "`Verdaccio requires at least Node.js v24` → a script a 6-os Verdacciót használja; ne írd át 7-esre Node 22-n.",
            "`EPUBLISHCONFLICT` → az adott verzió már fent van: `npm version patch --no-git-tag-version` a `projects/ds`-ben.",
            "A consumer-app a 4200-as porton ütközik a portállal → `npm start -- --port 4300`.",
        ],
        "optional": {
            "title": "Opcionális: CI (GitHub Actions), kb. 10 perc",
            "intro": [
                "Nincs a `step-08-publish` tagben: a `review-2026` ágon van, a repó gyökerében (`.github/workflows/ds-ci.yml`). Ha kimarad, a library ugyanúgy teljes értékű.",
                "Minden pushnál ugyanazt futtatja, amit kézzel: `npm ci`, `npm run build`, `npm test`, `npm pack --dry-run`. Lintert nem használunk: a szigorú TypeScript (TS 6-ban a `strict` alapértelmezett) és az Angular sablonellenőrzése (`strictTemplates` + extended diagnostics, szintén alapból) a buildben fut.",
                "Publikálni nem publikál: a képzésen a Verdaccio a registry. Céges környezetben (GitLab, Azure DevOps, Nexus) ugyanez a négy parancs fut, és egy tagre induló lépés `npm publish`-sal, tokennel tölt fel a céges registrybe.",
            ],
            "file": ".github/workflows/ds-ci.yml",
        },
    },
    {
        "file": "09-scrap-list.md",
        "tag": "step-09-scrap-list",
        "prev": "step-08-publish",
        "title": "9. lépés (opcionális) – Mai rögzítések listája",
        "slot": "opcionális, kb. 15 perc – a 6. lépés után bármikor (a selejt oldal a 6–8. lépésben nem változik)",
        "goal": "A Selejtrögzítés alatt táblázat a mai rögzítésekről és összesítés hibakódonként. Egy csak megjelenítő komponens (`ScrapList`), amely inputként kapja az adatot, az összesítéseket `computed` signalok adják.",
        "commands": """# a ds-workspace mappában
npx ng g c pages/scrap/scrap-list --project portal --flat --inline-template --inline-style --skip-tests""",
        "say": [
            "Megjelenítő komponens: `input.required()` az adat, nincs benne logika a mentésről – a szülő (`Scrap`) tartja a listát egy `signal`-ban.",
            "`computed`: az összesen és a hibakódonkénti bontás magától frissül minden új rögzítésnél, nincs kézi újraszámolás.",
            "`signal.update()` immutábilisan: új tömb, a legújabb elöl – így a változásérzékelés biztosan észreveszi.",
            "Magyar számformátum (1 524) a 6. lépésben beállított `LOCALE_ID` miatt.",
            "Élesben a lista a backendről jönne (`httpResource`), a rögzítés után `reload()`.",
        ],
        "files": [
            ("full", "ds-workspace/projects/portal/src/app/pages/scrap/scrap-list.ts", "felülírja a generáltat"),
            ("diff", "ds-workspace/projects/portal/src/app/pages/scrap/scrap.ts"),
            ("diff", "ds-workspace/projects/portal/src/app/pages/scrap/scrap.html"),
            ("note", "Teszt (ha a 7. lépés már megvolt): egy új eset a selejt oldal tesztjében."),
            ("diff", "ds-workspace/projects/portal/src/app/pages/scrap/scrap.spec.ts"),
        ],
        "check": """npm start
# Selejtrögzítés: két rögzítés után a táblázatban 2 sor, a legújabb felül;
# alatta „Összesen: … db · <hibakód>: … db”, a leggyakoribb hibakód elöl
npm test   # portal: 4 teszt zöld""",
        "pitfalls": [
            "A lista nem frissül → a `push()` helyett `update((list) => [új, ...list])` kell (új tömb).",
            "`Circular dependency` figyelmeztetés → a `scrap-list.ts` a `ScrapReport`-ot `import type`-pal hozza be.",
            "Pont helyett vessző / angol számformátum → hiányzik a 6. lépés `LOCALE_ID` beállítása.",
        ],
    },
]


def render(step: dict) -> str:
    tag, prev = step["tag"], step["prev"]
    out = [f"# {step['title']}", ""]
    out += [f"> **Tag:** `{tag}` · **Idő:** {step['slot']}"]
    if prev:
        out += [f"> **Változások:** `git diff {prev} {tag}` · [GitHub összevetés]({REPO}/compare/{prev}...{tag})"]
    out += ["", "## Cél", "", step["goal"], ""]
    out += ["## Mit mondj el", ""] + [f"- {s}" for s in step["say"]] + [""]
    if step["commands"]:
        out += ["## Parancsok (a fájlok előtt)", "", fence("shell", step["commands"]), ""]
    out += ["## Fájlok", "", "Sorrendben, felülről lefelé (a ▶ jelölt parancsokat ott futtasd, ahol a listában állnak); `új` = teljes tartalom, `módosítás` = diff (`+` sor beírandó, `-` sor törlendő), utána a fájl teljes új tartalma, ha gyorsan felül akarod írni.", ""]
    for spec in step["files"]:
        kind = spec[0]
        if kind == "note":
            out += [spec[1], ""]
        elif kind == "cmd":
            out += [f"### ▶ futtasd: {spec[1]}", "", fence("shell", spec[2]), ""]
        elif kind == "snippet":
            out += [fence(spec[1], spec[2]), ""]
        elif kind == "del":
            out += [f"### törlés: `{spec[1]}`", ""]
        elif kind in ("new", "full"):
            path = spec[1]
            label = "új" if kind == "new" else f"teljes tartalom ({spec[2]})"
            out += [f"### {label}: `{path}`", "", fence(LANG.get(Path(path).suffix, ""), show(tag, path)), ""]
        elif kind == "diff":
            path = spec[1]
            out += [f"### módosítás: `{path}`", "", fence("diff", diff(prev, tag, path)), ""]
            out += ["Teljes új tartalom (ezzel felülírható a fájl):", "", fence(LANG.get(Path(path).suffix, ""), show(tag, path)), ""]
    if step.get("after"):
        out += ["## Parancsok (a fájlok után)", "", fence("shell", step["after"]), ""]
    out += ["## Ellenőrzés", "", fence("shell", step["check"]), ""]
    out += ["## Ha elakad", ""] + [f"- {p}" for p in step["pitfalls"]] + [""]
    if "optional" in step:
        opt = step["optional"]
        out += [f"## {opt['title']}", ""] + [f"- {p}" for p in opt["intro"]] + [""]
        out += [f"### új: `{opt['file']}`", "", fence("yaml", (ROOT / opt["file"]).read_text(encoding="utf-8").rstrip("\n")), ""]
    out += [
        "## Lemaradás esetén",
        "",
        fence("shell", f"git stash\ngit checkout {tag}\ncd ds-workspace\nnpm install"),
        "",
    ]
    return "\n".join(out)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    index = [
        "# Lépések – mit kell begépelni",
        "",
        "Lépésenként: cél, mit mondj el, parancsok, a létrehozandó/módosítandó fájlok kóddal, ellenőrzés, tipikus hibák.",
        "A kód a git tagekből generálódik (`kepzes-2026/lepesek_generalo.py`), így mindig egyezik a taggel.",
        "",
        "| Lépés | Tag | Idő |",
        "|---|---|---|",
    ]
    for step in STEPS:
        (OUT / step["file"]).write_text(render(step) + "\n", encoding="utf-8")
        index.append(f"| [{step['title']}]({step['file']}) | `{step['tag']}` | {step['slot']} |")
    index += [
        "",
        "Lépkedés a tagek között: `git stash`, majd `git checkout step-0N-…`; vissza: `git checkout review-2026`, `git stash pop`.",
        "",
    ]
    (OUT / "README.md").write_text("\n".join(index), encoding="utf-8")
    print(f"{len(STEPS)} lépés → {OUT}")


if __name__ == "__main__":
    main()
