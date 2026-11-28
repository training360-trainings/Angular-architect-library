# Gyártósor portál (portal)

A `@cherryapp/ds` demó alkalmazása: egy **kitalált gyár** üzemi portálja. Fejlesztéskor a library **forráskódját** használja (`tsconfig.json` `paths`), így a library változásai azonnal látszanak, külön build nélkül.

```shell
npm start      # a ds-workspace mappában → http://localhost:4200
```

## Oldalak

| Útvonal         | Oldal          | Mit mutat be                                                                                                                                                                             | Lépés |
| --------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| `/`             | Kezdőlap       | `DsButton` változatok, `DsStatusBadge` állapotok                                                                                                                                         | 2–3   |
| `/andon`        | Andon tábla    | `LineDirectory` (`httpResource`), automatikus frissítés, állapotszínek, teljesítés és selejtarány                                                                                        | 6     |
| `/selejt`       | Selejtrögzítés | Signal Forms (`form()`, `[formRoot]`, `submission`), `DsFormField`, lot-szám és darabszám mező, gyártási validátorok, mezők közötti (lot ↔ sor) és feltételes szabály, CVA-s `nz-select` | 4–6   |
| `/muszakatadas` | Műszakátadás   | `DsShiftPicker`, `validate()` + `valueOf()` (selejt ≤ legyártott), `required({ when })`, CVA-s `nz-checkbox`                                                                             | 4–5   |
| `/beallitasok`  | Beállítások    | `DsTheme`: márkaszín és sötét mód (csarnoki kijelző) futás közben; CVA-s `nz-radio-group`                                                                                                | 3     |

## Felépítés

```
src/app/
├── app.config.ts        provideDs(), provideLineDirectory(), magyar locale, router, HttpClient
├── app.routes.ts        lusta betöltésű oldalak (loadComponent)
├── app.ts / app.html    NG-Zorro layout és menü
├── data/production.ts   hibakódok (kitalált törzsadat)
└── pages/
    ├── home/
    ├── andon/
    ├── scrap/           scrap.ts + .html + .spec.ts
    ├── handover/
    └── settings/
public/data/lines.json   minta: gyártósorok állapota (élesben API)
```
