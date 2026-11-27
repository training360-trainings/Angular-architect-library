# ds-workspace

Angular CLI workspace két projekttel:

| Projekt                               | Típus      | Leírás                                                                      |
| ------------------------------------- | ---------- | --------------------------------------------------------------------------- |
| [`ds`](projects/ds/README.md)         | library    | `@cherryapp/ds` – NG-Zorro alapú design system                              |
| [`portal`](projects/portal/README.md) | alkalmazás | Gyártósor portál – a library demója, fejlesztéskor a forráskódból használja |

A tanfolyam leírása és a lépések: [a repó fő README-je](../README.md).

## Parancsok

| Parancs                 | Mit csinál                                                      |
| ----------------------- | --------------------------------------------------------------- |
| `npm start`             | Gyártósor portál fejlesztői szerver: http://localhost:4200      |
| `npm test`              | unit tesztek (ds + portal), egyszer                             |
| `npm run test:watch`    | ds tesztek figyelő módban                                       |
| `npm run build`         | library + portal production build                               |
| `npm run build:ds`      | csak a library → `dist/ds`                                      |
| `npm run watch:ds`      | library build figyelő módban (ha a `paths` a `dist`-re mutatna) |
| `npm run pack:ds`       | library build + `npm pack` → `dist/cherryapp-ds-<verzió>.tgz`   |
| `npm run registry`      | helyi Verdaccio registry: http://localhost:4873                 |
| `npm run publish:local` | publikálás a helyi registrybe                                   |
| `npm run publish:npm`   | publikálás az npmjs-re (`@cherryapp` fiók, csak az előadó)      |
| `npm run check-env`     | környezet-ellenőrzés (Node, npm, registry)                      |

## Fontos fájlok

| Fájl                       | Szerepe                                                                      |
| -------------------------- | ---------------------------------------------------------------------------- |
| `angular.json`             | projektek, builderek, a portál `styles` és `assets` beállításai              |
| `tsconfig.json`            | `paths`: a `@cherryapp/ds/*` importok a library forrására mutatnak           |
| `projects/ds/package.json` | a csomag neve, verziója, peer függőségei és **belépési pontjai** (`exports`) |
| `verdaccio/config.yaml`    | helyi registry; képzési beállítás, élesben nem így                           |
