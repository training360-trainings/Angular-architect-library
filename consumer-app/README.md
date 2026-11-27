# consumer-app – Raktári átvétel

Külön Angular 22 alkalmazás, amely a `@cherryapp/ds`-t **npm csomagként** használja, nem a forráskódból. Így néz ki egy másik csapat (pl. a raktár / logisztika) alkalmazása, amely a design systemet csak telepíti.

Élesben ez egy külön repó lenne; a képzésen a könnyebb klónozás miatt van itt.

## Telepítés

**A) npmjs.com-ról** (a publikált `@cherryapp/ds`):

```bash
npm install
npm start      # http://localhost:4200 (ha a portál fut, akkor: npm start -- --port 4300)
```

**B) A helyi Verdaccióból** (a képzésen, a saját publikálás után):

```bash
cp .npmrc.example .npmrc        # @cherryapp:registry=http://localhost:4873/
npm install
```

A `package-lock.json` és a `.npmrc` nincs a repóban, mert attól függ, honnan telepítesz.

## Mit kell beállítani egy fogyasztó alkalmazásban?

1. Függőségek: `npm i @cherryapp/ds ng-zorro-antd`
2. `angular.json` → `styles`: NG-Zorro CSS + `node_modules/@cherryapp/ds/styles/tokens.css`; `assets`: a sötét téma CSS-e (ld. a fájlt)
3. `app.config.ts` → `provideDs({ primaryColor: '#2e7d32' })` – itt zöld a márkaszín, a portálon kék: ugyanaz a design system, más alkalmazás
4. Importok a belépési pontokról: `@cherryapp/ds/form-controls`, `@cherryapp/ds/validators` …

## Frissítés új verzióra

```bash
npm outdated @cherryapp/ds
npm i @cherryapp/ds@latest     # minor/patch: visszafelé kompatibilis
```

1.0 alatt a minor verzió is tartalmazhat breaking change-et – ezt a csomag `CHANGELOG.md`-je jelzi (`node_modules/@cherryapp/ds/CHANGELOG.md`).

## Teszt

```bash
npm test
```
