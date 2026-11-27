# Változásnapló – @cherryapp/ds

A verziózás a [semver](https://semver.org/lang/hu/) szabályait követi. 1.0 alatt a breaking change a **minor** verziót emeli.

## 0.1.0

Első kiadás.

- `core`: `provideDs()`, `DS_CONFIG`, `DsTheme` (márkaszín, sötét mód), design tokenek (`styles/tokens.css`)
- `button`: `DsButton`
- `form-field`: `DsFormField`
- `status`: `DsStatusBadge` (fut / áll / hiba / karbantartás)
- `form-controls`: `DsLotNumberInput`, `DsQuantityInput`, `DsShiftPicker` (Signal Forms `FormValueControl`)
- `validators`: cikkszám, gyártási rendelés, lot-szám, lot ↔ sor egyezés – tiszta TS, Signal Forms és Reactive Forms
- `lines`: `provideLineDirectory()`, `LineDirectory` (gyártósorok állapota)
