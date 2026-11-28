# @cherryapp/ds

NG-Zorro alapú Angular design system gyártási (shop floor) alkalmazásokhoz – képzési példa ([Angular 22 design system képzés](https://github.com/training360-trainings/Angular-architect-library/tree/review-2026)).

- Angular 22, standalone komponensek, signals, **Signal Forms**
- NG-Zorro 22 témázás + saját komponensek, Andon állapotszínek, sötét mód csarnoki kijelzőkhöz
- Gyártási validátorok (cikkszám, gyártási rendelés, lot-szám) Signal Forms és Reactive Forms adapterrel

> A formátumok és törzsadatok egy kitalált gyár szabályai.

## Telepítés

```shell
npm i @cherryapp/ds ng-zorro-antd
```

Peer függőségek: `@angular/core`, `@angular/common`, `@angular/forms` (^22.3), `ng-zorro-antd` (^22.2), `@ant-design/icons-angular` (^22). Az npm 7+ ezeket magától telepíti, ha hiányoznak.

`angular.json` (`build.options`):

```json
"styles": [
  "node_modules/ng-zorro-antd/ng-zorro-antd.variable.min.css",
  "node_modules/@cherryapp/ds/styles/tokens.css",
  "src/styles.css"
],
"assets": [
  { "glob": "**/*", "input": "public" },
  { "glob": "ng-zorro-antd.dark.min.css", "input": "node_modules/ng-zorro-antd", "output": "themes" }
]
```

`app.config.ts`:

```ts
import { provideDs } from '@cherryapp/ds/core';

export const appConfig: ApplicationConfig = {
  providers: [provideDs({ primaryColor: '#0b5cad', icons: [HomeOutline] })],
};
```

## Belépési pontok

| Import                            | Tartalom                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `@cherryapp/ds`                   | `DS_VERSION`                                                                    |
| `@cherryapp/ds/core`              | `provideDs()`, `DS_CONFIG`, `DsTheme`, alap hibaüzenetek                        |
| `@cherryapp/ds/button`            | `DsButton`                                                                      |
| `@cherryapp/ds/form-field`        | `DsFormField`                                                                   |
| `@cherryapp/ds/status`            | `DsStatusBadge`, `DsStatus`                                                     |
| `@cherryapp/ds/form-controls`     | `DsLotNumberInput`, `DsQuantityInput`, `DsShiftPicker`, `currentShift()`        |
| `@cherryapp/ds/validators`        | `isValidLotNumber()` …, Signal Forms szabályok, `DsValidators` (Reactive Forms) |
| `@cherryapp/ds/lines`             | `provideLineDirectory()`, `LineDirectory`, `ProductionLineStatus`               |
| `@cherryapp/ds/styles/tokens.css` | design tokenek (CSS változók)                                                   |

## Beállítások – `provideDs(options)`

| Opció           | Alapérték                           | Leírás                                                   |
| --------------- | ----------------------------------- | -------------------------------------------------------- |
| `primaryColor`  | `#0b5cad`                           | márkaszín (NG-Zorro `theme.primaryColor`)                |
| `darkThemeHref` | `themes/ng-zorro-antd.dark.min.css` | a sötét NG-Zorro téma útvonala az assetek között         |
| `errorMessages` | magyar üzenetek                     | hibaüzenetek `kind` szerint, `{mező}` behelyettesítéssel |
| `icons`         | `[]`                                | az alkalmazás saját NG-Zorro ikonjai                     |

## Komponensek

### `<ds-button>`

```html
<ds-button variant="danger" icon="stop" (pressed)="stopLine()">Vészleállítás</ds-button>
```

| Input                 | Típus                                            | Alap        |
| --------------------- | ------------------------------------------------ | ----------- |
| `variant`             | `'primary' \| 'secondary' \| 'danger' \| 'link'` | `'primary'` |
| `type`                | `'button' \| 'submit'`                           | `'button'`  |
| `disabled`, `loading` | `boolean`                                        | `false`     |
| `icon`                | NG-Zorro ikon neve                               | –           |

Output: `pressed` (letiltva és töltés közben nem jelez).

### `<ds-status-badge>`

```html
<ds-status-badge status="fault" /> <ds-status-badge status="stopped" label="Anyaghiány" />
```

Állapotok: `running` (Fut), `stopped` (Áll), `fault` (Hiba, villog), `maintenance` (Karbantartás). A színek a `--ds-status-*` tokenekből jönnek, sötét módban is olvashatók; `prefers-reduced-motion` esetén nem villog.

### `<ds-form-field>`

```html
<ds-form-field label="Lot-szám" for="lot" hint="Sor – nap – sorszám" [field]="form.lotNumber">
  <ds-lot-number-input inputId="lot" [formField]="form.lotNumber" />
</ds-form-field>
```

A Signal Forms mezőből olvassa a kötelezőséget és a hibákat; hibát csak `touched` állapotban mutat. A szülő `<form nz-form nzLayout="vertical">` legyen.

### Űrlapelemek (`FormValueControl`)

```html
<ds-lot-number-input inputId="lot" [formField]="form.lotNumber" />
<ds-quantity-input inputId="qty" unit="db" [formField]="form.quantity" />
<ds-shift-picker [formField]="form.shift" />
```

| Komponens          | Érték típusa                          | Megjegyzés                                                       |
| ------------------ | ------------------------------------- | ---------------------------------------------------------------- |
| `DsLotNumberInput` | `string`                              | gépelés közben tagol: `L03-261127-014`                           |
| `DsQuantityInput`  | `number \| null`                      | ezres tagolás, mértékegység utótag (`unit`)                      |
| `DsShiftPicker`    | `'morning' \| 'afternoon' \| 'night'` | `nz-segmented` becsomagolva; `currentShift()` az aktuális műszak |

Signal Formsban `[formField]`-del kötjük őket, de **Reactive Formsban is működnek**, külön kód nélkül:

```html
<ds-lot-number-input [formControl]="lotControl" />
```

## Validátorok

```ts
import { lotMatchesLine, lotNumber, partNumber, workOrder } from '@cherryapp/ds/validators';

form(model, (path) => {
  required(path.lotNumber);
  lotNumber(path.lotNumber);
  lotMatchesLine(path.lotNumber, path.line); // mezők közötti: a lot sorkódja = a sor
  partNumber(path.partNumber, { message: 'Saját hibaüzenet' });
  workOrder(path.workOrder);
});
```

| Formátum          | Minta                                     | Tiszta TS függvény                    |
| ----------------- | ----------------------------------------- | ------------------------------------- |
| Cikkszám          | `VLV-10234-A1`                            | `isValidPartNumber()`                 |
| Gyártási rendelés | `WO-1234567`                              | `isValidWorkOrder()`                  |
| Lot-szám          | `L03-261127-014` (sor – ÉÉHHNN – sorszám) | `isValidLotNumber()`, `lotLineCode()` |

Reactive Forms: `new FormControl('', [Validators.required, DsValidators.lotNumber()])`, csoportszinten `DsValidators.lotMatchesLine('lotNumber', 'line')`.

Az üres értéket egyik szabály sem ellenőrzi – arra a `required()` való.

## Gyártósorok – `@cherryapp/ds/lines`

```ts
providers: [provideLineDirectory({ url: '/api/lines', refreshMs: 10_000 })];
```

```ts
const lines = inject(LineDirectory);
lines.lines(); // Signal<ProductionLineStatus[]>
lines.byCode('L03');
lines.reload();
lines.autoRefresh(); // komponens konstruktorában: frissít, amíg a komponens él
```

## Fejlesztés

```shell
npm run build:ds     # → dist/ds
npm test             # Vitest
npm run pack:ds      # → dist/cherryapp-ds-<verzió>.tgz
```

Új belépési pont: mappa `src/<név>/public-api.ts`-szel, majd egy sor a `package.json` `exports` mezőjébe (`"./<név>": "./src/<név>/public-api.ts"`).
